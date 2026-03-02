// src/middleware/validator.middleware.js
const logger = require('../config/logger.config');

function validate(req, res, next) {
  // Validate path params (id/alertId) if present
  const { id, alertId } = req.params || {};
  const idToValidate = id || alertId;
  if (idToValidate !== undefined && (isNaN(idToValidate) || parseInt(idToValidate, 10) <= 0)) {
    return res.status(400).json({ success: false, error: 'Invalid alert ID' });
  }

  // Validate remediation action if present
  const { action } = req.body || {};
  if (action !== undefined) {
    const validActions = [
      'delete_document',
      'delete_table',
      'delete_page',
      'update_permissions',
      'mark_resolved'
    ];
    if (!validActions.includes(action)) {
      return res.status(400).json({
        success: false,
        error: `Invalid action. Valid actions: ${validActions.join(', ')}`
      });
    }
  }

  // Validate query params if present
  const { limit, status, severity } = req.query || {};
  if (limit !== undefined) {
    const n = parseInt(limit, 10);
    if (isNaN(n) || n < 1 || n > 1000) {
      return res.status(400).json({ success: false, error: 'Limit must be between 1 and 1000' });
    }
  }

  const validStatuses = ['open', 'resolved', 'ignored'];
  if (status !== undefined && !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      error: `Invalid status. Valid values: ${validStatuses.join(', ')}`
    });
  }

  const validSeverities = ['critical', 'high', 'medium', 'low'];
  if (severity !== undefined && !validSeverities.includes(severity)) {
    return res.status(400).json({
      success: false,
      error: `Invalid severity. Valid values: ${validSeverities.join(', ')}`
    });
  }

  next();
}

module.exports = { validate };