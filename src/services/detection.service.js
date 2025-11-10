// src/services/detection.service.js
const codaConfig = require('../config/coda.config');
const logger = require('../config/logger.config');
const { scanForSensitiveData, containsSensitiveData } = require('../utils/patterns');
const { isDocumentInactive } = require('../utils/helpers');
const { ALERT_TYPES, SEVERITY_LEVELS } = require('../utils/constants');

class DetectionService {
  // Detect inactive documents
  detectInactiveDocuments(documents) {
    const alerts = [];
    const threshold = codaConfig.inactiveDaysThreshold;

    documents.forEach(doc => {
      if (doc.updatedAt && isDocumentInactive(doc.updatedAt, threshold)) {
        alerts.push({
          alert_type: ALERT_TYPES.INACTIVE_DOCUMENT,
          severity: SEVERITY_LEVELS.LOW,
          document_id: doc.id,
          document_name: doc.name,
          description: `Document has not been updated in ${threshold}+ days`,
          details: {
            last_updated: doc.updatedAt,
            created_at: doc.createdAt,
            owner: doc.owner
          }
        });
      }
    });

    logger.info(`Detected ${alerts.length} inactive documents`);
    return alerts;
  }

  // Detect publicly shared documents
  detectPublicDocuments(documents) {
    const alerts = [];

    documents.forEach(doc => {
      // Check if document is published/public
      if (doc.published || doc.isPublished) {
        alerts.push({
          alert_type: ALERT_TYPES.PUBLIC_DOCUMENT,
          severity: SEVERITY_LEVELS.HIGH,
          document_id: doc.id,
          document_name: doc.name,
          description: 'Document is publicly accessible',
          details: {
            published_url: doc.browserLink,
            owner: doc.owner,
            created_at: doc.createdAt
          }
        });
      }
    });

    logger.info(`Detected ${alerts.length} public documents`);
    return alerts;
  }

  // Detect sensitive data in table rows
  detectSensitiveDataInTable(docId, docName, table, rows) {
    const alerts = [];

    rows.forEach((row, index) => {
      // Extract all text from row values
      const rowText = Object.values(row.values || {})
        .map(val => {
          if (typeof val === 'object' && val !== null) {
            return JSON.stringify(val);
          }
          return String(val);
        })
        .join(' ');

      const findings = scanForSensitiveData(rowText);

      if (findings.length > 0) {
        const highestSeverity = this.getHighestSeverity(findings);
        
        alerts.push({
          alert_type: ALERT_TYPES.SENSITIVE_DATA_TABLE,
          severity: highestSeverity,
          document_id: docId,
          document_name: docName,
          table_id: table.id,
          table_name: table.name,
          description: `Sensitive data detected in table row`,
          details: {
            row_id: row.id,
            row_index: index + 1,
            findings: findings,
            table_type: table.tableType
          }
        });
      }
    });

    logger.info(`Detected ${alerts.length} sensitive data issues in table ${table.name}`);
    return alerts;
  }

  // Detect sensitive data in page content
  detectSensitiveDataInPage(docId, docName, page, content) {
    const alerts = [];

    // Extract text from content (might be HTML or markdown)
    let textContent = '';
    if (typeof content === 'string') {
      textContent = content;
          } else if (content.contentHtml) {
      textContent = content.contentHtml;
    } else if (content.content) {
      textContent = content.content;
    }

    // Remove HTML tags for better scanning
    textContent = textContent.replace(/<[^>]*>/g, ' ');

    const findings = scanForSensitiveData(textContent);

    if (findings.length > 0) {
      const highestSeverity = this.getHighestSeverity(findings);
      
      alerts.push({
        alert_type: ALERT_TYPES.SENSITIVE_DATA_PAGE,
        severity: highestSeverity,
        document_id: docId,
        document_name: docName,
        page_id: page.id,
        page_name: page.name,
        description: `Sensitive data detected in page content`,
        details: {
          findings: findings,
          page_type: page.contentType
        }
      });
    }

    logger.info(`Scanned page ${page.name} for sensitive data`);
    return alerts;
  }

  // Get highest severity from findings
  getHighestSeverity(findings) {
    const severityOrder = {
      'critical': 4,
      'high': 3,
      'medium': 2,
      'low': 1
    };

    let highest = SEVERITY_LEVELS.LOW;
    let highestValue = 0;

    findings.forEach(finding => {
      const value = severityOrder[finding.severity] || 0;
      if (value > highestValue) {
        highestValue = value;
        highest = finding.severity;
      }
    });

    return highest;
  }

  // Detect external sharing
  detectExternalSharing(docId, docName, permissions) {
    const alerts = [];

    if (!permissions || !permissions.items) {
      return alerts;
    }

    permissions.items.forEach(permission => {
      // Check if shared with external domains
      if (permission.principal && permission.principal.email) {
        const email = permission.principal.email;
        const domain = email.split('@')[1];

        // You can customize this logic based on your organization's domain
        const isExternal = !domain.includes('yourdomain.com'); // Replace with actual logic

        if (isExternal) {
          alerts.push({
            alert_type: ALERT_TYPES.EXTERNAL_SHARE,
            severity: SEVERITY_LEVELS.MEDIUM,
            document_id: docId,
            document_name: docName,
            description: `Document shared with external user`,
            details: {
              shared_with: email,
              domain: domain,
              access_level: permission.access
            }
          });
        }
      }
    });

    logger.info(`Detected ${alerts.length} external shares for document ${docName}`);
    return alerts;
  }
}

module.exports = new DetectionService();