// src/jobs/scanner.job.js
const documentService = require('../services/document.service');
const AlertModel = require('../models/alert.model');
const ScanModel = require('../models/scan.model');
const logger = require('../config/logger.config');

class ScannerJob {
  // Execute full scan job
  async executeScan(scanType = 'manual_scan') {
    let scanId;
    
    try {
      logger.info(`Starting ${scanType}...`);
      scanId = ScanModel.create(scanType);

      const result = await documentService.scanAllDocuments();

      // Save alerts to database
      let alertsCreated = 0;
      for (const alertData of result.alerts) {
        try {
          AlertModel.create(alertData);
          alertsCreated++;
        } catch (error) {
          logger.error('Error creating alert:', error);
        }
      }

      // Update scan record
      ScanModel.updateProgress(scanId, result.documentsScanned, alertsCreated);
      ScanModel.complete(scanId, true);

      logger.info(`Scan completed successfully`);
      
      return {
        success: true,
        scanId,
        documentsScanned: result.documentsScanned,
        alertsCreated
      };
    } catch (error) {
      logger.error('Scan job failed:', error);
      
      if (scanId) {
        ScanModel.complete(scanId, false, error.message);
      }

      return {
        success: false,
        error: error.message
      };
    }
  }

  // Execute scan for specific document
  async executeDocumentScan(docId, docName) {
    try {
      logger.info(`Scanning specific document: ${docId}`);
      
      const doc = { id: docId, name: docName };
      const alerts = await documentService.scanDocument(doc);

      // Save alerts
      let alertsCreated = 0;
      for (const alertData of alerts) {
        try {
          AlertModel.create(alertData);
          alertsCreated++;
        } catch (error) {
          logger.error('Error creating alert:', error);
        }
      }

      logger.info(`Document scan completed. Alerts: ${alertsCreated}`);
      
      return {
        success: true,
        alertsCreated,
        alerts
      };
    } catch (error) {
      logger.error('Document scan failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new ScannerJob();