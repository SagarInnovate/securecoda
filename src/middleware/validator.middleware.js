// src/middleware/validator.middleware.js
const logger = require('../config/logger.config');

class ValidatorMiddleware {
  // Validate alert ID
  validateAlertId(req, res, next) {
    const { id, alertId } = req.params;
    const idToValidate = id || alertId;

    if (!idToValidate || isNaN(idToValidate)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid alert ID'
      });
    }

    next();
  }

  // Validate remediation request
  validateRemediationRequest(req, res, next) {
    const { action } = req.body;

    const validActions = [
      'delete_document',
      'delete_table',
      'delete_page',
      'update_permissions',
      'mark_resolved'
    ];

    if (!action) {
      return res.status(400).json({
        success: false,
        error: 'Action is required'
      });
    }

    if (!validActions.includes(action)) {
      return res.status(400).json({
        success: false,
        error: `Invalid action. Valid actions: ${validActions.join(', ')}`
      });
    }

    next();
  }

  // Validate query parameters
  validateQueryParams(req, res, next) {
    const { limit, status, severity } = req.query;

    if (limit && (isNaN(limit) || parseInt(limit) < 1 || parseInt(limit) > 1000)) {
      return res.status(400).json({
        success: false,
        error: 'Limit must be between 1 and 1000'
      });
    }

    const validStatuses = ['open', 'resolved', 'ignored'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Valid values: ${validStatuses.join(', ')}`
      });
    }

    const validSeverities = ['critical', 'high', 'medium', 'low'];
    if (severity && !validSeverities.includes(severity)) {
      return res.status(400).json({
        success: false,
        error: `Invalid severity. Valid values: ${validSeverities.join(', ')}`
      });
    }

    next();
  }
}

module.exports = new ValidatorMiddleware();