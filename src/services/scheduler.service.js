// src/services/scheduler.service.js
const cron = require('node-cron');
const documentService = require('./document.service');
const AlertModel = require('../models/alert.model');
const ScanModel = require('../models/scan.model');
const logger = require('../config/logger.config');
const codaConfig = require('../config/coda.config');

class SchedulerService {
  constructor() {
    this.tasks = [];
    this.isRunning = false;
  }

  // Start scheduler
  start() {
    if (this.isRunning) {
      logger.warn('Scheduler is already running');
      return;
    }

    const intervalMinutes = codaConfig.scanIntervalMinutes;
    const cronExpression = `*/${intervalMinutes} * * * *`; // Every N minutes

    logger.info(`Starting scheduler with interval: ${intervalMinutes} minutes`);

    // Schedule document scanning
    const scanTask = cron.schedule(cronExpression, async () => {
      await this.runScheduledScan();
    });

    this.tasks.push(scanTask);
    this.isRunning = true;

    logger.info('Scheduler started successfully');

    // Run initial scan after 10 seconds
    setTimeout(() => {
      this.runScheduledScan();
    }, 10000);
  }

  // Stop scheduler
  stop() {
    if (!this.isRunning) {
      logger.warn('Scheduler is not running');
      return;
    }

    this.tasks.forEach(task => task.stop());
    this.tasks = [];
    this.isRunning = false;

    logger.info('Scheduler stopped');
  }

  // Run scheduled scan
  async runScheduledScan() {
    if (this.currentScanId) {
      logger.warn('Scan already in progress, skipping...');
      return;
    }

    let scanId;
    try {
      logger.info('Starting scheduled scan...');
      scanId = ScanModel.create('scheduled_scan');
      this.currentScanId = scanId;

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
      this.currentScanId = null;
    }
  }

  // Trigger manual scan
  async triggerManualScan() {
    logger.info('Manual scan triggered');
    return await this.runScheduledScan();
  }

  // Get scheduler status
  getStatus() {
    return {
      isRunning: this.isRunning,
      scanInterval: codaConfig.scanIntervalMinutes,
      activeTasks: this.tasks.length,
      currentScanInProgress: !!this.currentScanId
    };
  }
}

module.exports = new SchedulerService();