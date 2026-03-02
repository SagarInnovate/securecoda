// src/services/document.service.js
const codaService = require('./coda.service');
const detectionService = require('./detection.service');
const logger = require('../config/logger.config');
const codaConfig = require('../config/coda.config');

class DocumentService {
  // Scan all documents
  async scanAllDocuments() {
    logger.info('Starting full document scan...');

    const documents = await codaService.listDocuments();
    const alerts = [];

    if (codaConfig.enableInactiveDocumentDetection) {
      alerts.push(...detectionService.detectInactiveDocuments(documents));
    }

    if (codaConfig.enablePublicShareDetection) {
      alerts.push(...detectionService.detectPublicDocuments(documents));
    }

    if (codaConfig.enableSensitiveDataScan && documents.length) {
      const documentAlerts = await Promise.all(
        documents.map(doc =>
          this.scanDocument(doc).catch(error => {
            logger.error(`Error scanning document ${doc.id}: ${error.message}`);
            return [];
          })
        )
      );

      documentAlerts.flat().forEach(alert => alerts.push(alert));
    }

    logger.info(`Scan completed. Total alerts: ${alerts.length}`);
    return {
      documentsScanned: documents.length,
      alerts
    };
  }

  // Scan single document
  async scanDocument(doc) {
    logger.info(`Scanning document: ${doc.name} (${doc.id})`);

    const alerts = [];

    const [tables, pages] = await Promise.all([
      codaService.listTables(doc.id),
      codaService.listPages(doc.id)
    ]);

    const tableAlerts = await Promise.all(
      tables.map(async table => {
        try {
          const rows = await codaService.getTableRows(doc.id, table.id);
          return detectionService.detectSensitiveDataInTable(doc.id, doc.name, table, rows);
        } catch (error) {
          logger.error(`Table scan failed ${table.id}: ${error.message}`);
          return [];
        }
      })
    );

    tableAlerts.flat().forEach(alert => alerts.push(alert));

    const pageAlerts = await Promise.all(
      pages.map(async page => {
        try {
          const content = await codaService.getPageContent(doc.id, page.id);
          return detectionService.detectSensitiveDataInPage(doc.id, doc.name, page, content);
        } catch (error) {
          logger.error(`Page scan failed ${page.id}: ${error.message}`);
          return [];
        }
      })
    );

    pageAlerts.flat().forEach(alert => alerts.push(alert));

    const sharingAlerts = await this.getSharingAlerts(doc);
    alerts.push(...sharingAlerts);

    logger.info(`Document ${doc.name} scanned. Found ${alerts.length} alerts.`);
    return alerts;
  }

  async getSharingAlerts(doc) {
    try {
      const permissions = await codaService.getDocumentPermissions(doc.id);
      if (!permissions) {
        return [];
      }

      return detectionService.detectExternalSharing(doc.id, doc.name, permissions);
    } catch (error) {
      logger.debug(`Could not fetch permissions for document ${doc.id}`);
      return [];
    }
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