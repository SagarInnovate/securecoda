// src/services/scheduler.service.js
const cron = require('node-cron');
const documentService = require('./document.service');
const AlertModel = require('../models/alert.model');
const ScanModel = require('../models/scan.model');
const logger = require('../config/logger.config');
const codaConfig = require('../config/coda.config');

class SchedulerService {
  // Start scheduler (idempotent simple cron)
  start() {
    const intervalMinutes = codaConfig.scanIntervalMinutes;
    const cronExpression = `*/${intervalMinutes} * * * *`;

    logger.info(`Starting scheduler with interval: ${intervalMinutes} minutes`);

    cron.schedule(cronExpression, () => {
      this.runScheduledScan();
    });

    // Initial delayed run
    setTimeout(() => this.runScheduledScan(), 10000);

    logger.info('Scheduler started successfully');
  }

  // Run scheduled scan
  async runScheduledScan() {
    let scanId;
    try {
      logger.info('Starting scheduled scan...');
      scanId = ScanModel.create('scheduled_scan');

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

      // Update scan status
      ScanModel.updateProgress(scanId, result.documentsScanned, alertsCreated);
      ScanModel.complete(scanId, true);

      logger.info(`Scheduled scan completed. Documents: ${result.documentsScanned}, Alerts: ${alertsCreated}`);
    } catch (error) {
      logger.error('Error in scheduled scan:', error);
      if (scanId) {
        ScanModel.complete(scanId, false, error.message);
      }
    } finally {
      // nothing
    }
  }

  // Trigger manual scan
  async triggerManualScan() {
    logger.info('Manual scan triggered');
    return await this.runScheduledScan();
  }

  // Minimal status
  getStatus() {
    return { scanInterval: codaConfig.scanIntervalMinutes };
  }
}

module.exports = new SchedulerService();