// src/controllers/remediation.controller.js
const remediationService = require('../services/remediation.service');
const schedulerService = require('../services/scheduler.service');
const codaService = require('../services/coda.service');
const scannerJob = require('../jobs/scanner.job');
const logger = require('../config/logger.config');

async function executeRemediation(req, res) {
  try {
    const { alertId } = req.params;
    const { action, executed_by } = req.body;

    if (!action) {
      return res.status(400).json({
        success: false,
        error: 'Remediation action is required'
      });
    }

    const result = await remediationService.executeRemediation(
      alertId,
      action,
      executed_by || 'api_user'
    );

    if (result.success) {
      res.json({
        success: true,
        message: 'Remediation executed successfully',
        data: result.result
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.errorMessage
      });
    }
  } catch (error) {
    logger.error('Error executing remediation:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

async function getRemediationHistory(req, res) {
  try {
    const { alertId } = req.params;
    const history = remediationService.getRemediationHistory(alertId);

    res.json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    logger.error('Error getting remediation history:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

async function getAllRemediationLogs(req, res) {
  try {
    const { limit } = req.query;
    const logs = remediationService.getAllRemediationLogs(limit ? parseInt(limit, 10) : 50);

    res.json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    logger.error('Error getting remediation logs:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

async function triggerScan(req, res) {
  try {
    logger.info('Manual scan triggered via API');
    scannerJob.executeScan('manual_scan').then(result => {
      logger.info('Manual scan completed:', result);
    });

    res.json({
      success: true,
      message: 'Scan triggered successfully'
    });
  } catch (error) {
    logger.error('Error triggering scan:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

async function testConnection(req, res) {
  try {
    const result = await codaService.testConnection();

    if (result.success) {
      res.json({
        success: true,
        message: 'Connection successful',
        data: result.user
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    logger.error('Error testing connection:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

async function getSchedulerStatus(req, res) {
  try {
    const status = schedulerService.getStatus();

    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    logger.error('Error getting scheduler status:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

module.exports = {
  executeRemediation,
  getRemediationHistory,
  getAllRemediationLogs,
  triggerScan,
  testConnection,
  getSchedulerStatus
};
