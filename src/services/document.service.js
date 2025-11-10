// src/services/document.service.js
const codaService = require('./coda.service');
const detectionService = require('./detection.service');
const logger = require('../config/logger.config');
const codaConfig = require('../config/coda.config');

class DocumentService {
  // Scan all documents
  async scanAllDocuments() {
    try {
      logger.info('Starting full document scan...');
      
      const documents = await codaService.listDocuments();
      const allAlerts = [];

      // Detect inactive documents
      if (codaConfig.enableInactiveDocumentDetection) {
        const inactiveAlerts = detectionService.detectInactiveDocuments(documents);
        allAlerts.push(...inactiveAlerts);
      }

      // Detect public documents
      if (codaConfig.enablePublicShareDetection) {
        const publicAlerts = detectionService.detectPublicDocuments(documents);
        allAlerts.push(...publicAlerts);
      }

      // Scan each document for sensitive data
      if (codaConfig.enableSensitiveDataScan) {
        for (const doc of documents) {
          try {
            const docAlerts = await this.scanDocument(doc);
            allAlerts.push(...docAlerts);
          } catch (error) {
            logger.error(`Error scanning document ${doc.id}:`, error.message);
          }
        }
      }

      logger.info(`Scan completed. Total alerts: ${allAlerts.length}`);
      return {
        documentsScanned: documents.length,
        alerts: allAlerts
      };
    } catch (error) {
      logger.error('Error in scanAllDocuments:', error);
      throw error;
    }
  }

  // Scan single document
  async scanDocument(doc) {
    const alerts = [];

    try {
      logger.info(`Scanning document: ${doc.name} (${doc.id})`);

      // Scan tables
      const tables = await codaService.listTables(doc.id);
      for (const table of tables) {
        try {
          const rows = await codaService.getTableRows(doc.id, table.id);
          const tableAlerts = detectionService.detectSensitiveDataInTable(
            doc.id,
            doc.name,
            table,
            rows
          );
          alerts.push(...tableAlerts);
        } catch (error) {
          logger.error(`Error scanning table ${table.id}:`, error.message);
        }
      }

      // Scan pages
      const pages = await codaService.listPages(doc.id);
      for (const page of pages) {
        try {
          const content = await codaService.getPageContent(doc.id, page.id);
          const pageAlerts = detectionService.detectSensitiveDataInPage(
            doc.id,
            doc.name,
            page,
            content
          );
          alerts.push(...pageAlerts);
        } catch (error) {
          logger.error(`Error scanning page ${page.id}:`, error.message);
        }
      }

      // Check permissions (if available)
      try {
        const permissions = await codaService.getDocumentPermissions(doc.id);
        if (permissions) {
          const sharingAlerts = detectionService.detectExternalSharing(
            doc.id,
            doc.name,
            permissions
          );
          alerts.push(...sharingAlerts);
        }
      } catch (error) {
        // Permissions API might not be available
        logger.debug(`Could not check permissions for document ${doc.id}`);
      }

      logger.info(`Document ${doc.name} scanned. Found ${alerts.length} alerts.`);
    } catch (error) {
      logger.error(`Error scanning document ${doc.id}:`, error);
    }

    return alerts;
  }

  // Get document summary
  async getDocumentSummary(docId) {
    try {
      const doc = await codaService.getDocument(docId);
      const tables = await codaService.listTables(docId);
      const pages = await codaService.listPages(docId);

      return {
        id: doc.id,
        name: doc.name,
        owner: doc.owner,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
        isPublished: doc.published || doc.isPublished,
        tableCount: tables.length,
        pageCount: pages.length,
        browserLink: doc.browserLink
      };
    } catch (error) {
      logger.error(`Error getting document summary for ${docId}:`, error);
      throw error;
    }
  }
}

module.exports = new DocumentService();