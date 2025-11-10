// src/services/remediation.service.js
const codaService = require('./coda.service');
const AlertModel = require('../models/alert.model');
const logger = require('../config/logger.config');
const { REMEDIATION_ACTIONS } = require('../utils/constants');
const { getDatabase } = require('../database/db');

class RemediationService {
  // Execute remediation action
  async executeRemediation(alertId, action, executedBy = 'system') {
    try {
      logger.info(`Executing remediation for alert ${alertId}: ${action}`);

      const alert = AlertModel.findById(alertId);
      if (!alert) {
        throw new Error('Alert not found');
      }

      if (alert.status === 'resolved') {
        throw new Error('Alert already resolved');
      }

      let result;
      let success = false;
      let errorMessage = null;

      try {
        switch (action) {
          case REMEDIATION_ACTIONS.DELETE_DOCUMENT:
            result = await this.deleteDocument(alert);
            success = true;
            break;

          case REMEDIATION_ACTIONS.DELETE_TABLE:
            result = await this.deleteTable(alert);
            success = true;
            break;

          case REMEDIATION_ACTIONS.DELETE_PAGE:
            result = await this.deletePage(alert);
            success = true;
            break;

          case REMEDIATION_ACTIONS.UPDATE_PERMISSIONS:
            result = await this.updatePermissions(alert);
            success = true;
            break;

          case REMEDIATION_ACTIONS.MARK_RESOLVED:
            result = { message: 'Marked as resolved' };
            success = true;
            break;

          default:
            throw new Error(`Unknown remediation action: ${action}`);
        }
      } catch (error) {
        success = false;
        errorMessage = error.message;
        logger.error(`Remediation failed:`, error);
      }

      // Log remediation action
      this.logRemediation(alertId, action, success ? 'success' : 'failed', executedBy, errorMessage, result);

      // Update alert status if successful
      if (success) {
        AlertModel.resolve(alertId, executedBy, action);
        logger.info(`Alert ${alertId} resolved successfully`);
      }

      return {
        success,
        result,
        errorMessage
      };
    } catch (error) {
      logger.error('Error in executeRemediation:', error);
      throw error;
    }
  }

  // Delete document
  async deleteDocument(alert) {
    if (!alert.document_id) {
      throw new Error('No document ID in alert');
    }

    await codaService.deleteDocument(alert.document_id);
    return {
      action: 'delete_document',
      document_id: alert.document_id,
      document_name: alert.document_name
    };
  }

  // Delete table
  async deleteTable(alert) {
    if (!alert.document_id || !alert.table_id) {
      throw new Error('Missing document or table ID in alert');
    }

    await codaService.deleteTable(alert.document_id, alert.table_id);
    return {
      action: 'delete_table',
      document_id: alert.document_id,
      table_id: alert.table_id,
      table_name: alert.table_name
    };
  }

  // Delete page
  async deletePage(alert) {
    if (!alert.document_id || !alert.page_id) {
      throw new Error('Missing document or page ID in alert');
    }

    await codaService.deletePage(alert.document_id, alert.page_id);
    return {
      action: 'delete_page',
      document_id: alert.document_id,
      page_id: alert.page_id,
      page_name: alert.page_name
    };
  }

  // Update document permissions
  async updatePermissions(alert) {
    if (!alert.document_id) {
      throw new Error('No document ID in alert');
    }

    // Make document private (unpublish)
    await codaService.updateDocumentPermissions(alert.document_id, false);
    return {
      action: 'update_permissions',
      document_id: alert.document_id,
      document_name: alert.document_name,
      new_status: 'private'
    };
  }

  // Log remediation action
  logRemediation(alertId, actionType, status, executedBy, errorMessage, details) {
    try {
      const db = getDatabase();
      const stmt = db.prepare(`
        INSERT INTO remediation_logs (
          alert_id, action_type, status, executed_by, error_message, details
        ) VALUES (?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        alertId,
        actionType,
        status,
        executedBy,
        errorMessage,
        JSON.stringify(details)
      );

      logger.info(`Remediation logged for alert ${alertId}`);
    } catch (error) {
      logger.error('Error logging remediation:', error);
    }
  }

  // Get remediation history for an alert
  getRemediationHistory(alertId) {
    try {
      const db = getDatabase();
      const stmt = db.prepare(`
        SELECT * FROM remediation_logs 
        WHERE alert_id = ? 
        ORDER BY executed_at DESC
      `);

      const logs = stmt.all(alertId);
      return logs.map(log => {
        if (log.details) {
          log.details = JSON.parse(log.details);
        }
        return log;
      });
    } catch (error) {
      logger.error('Error getting remediation history:', error);
      throw error;
    }
  }

  // Get all remediation logs
  getAllRemediationLogs(limit = 50) {
    try {
      const db = getDatabase();
      const stmt = db.prepare(`
        SELECT rl.*, a.alert_type, a.document_name 
        FROM remediation_logs rl
        LEFT JOIN alerts a ON rl.alert_id = a.id
        ORDER BY rl.executed_at DESC
        LIMIT ?
      `);

      const logs = stmt.all(limit);
      return logs.map(log => {
        if (log.details) {
          log.details = JSON.parse(log.details);
        }
        return log;
      });
    } catch (error) {
      logger.error('Error getting all remediation logs:', error);
      throw error;
    }
  }
}

module.exports = new RemediationService();