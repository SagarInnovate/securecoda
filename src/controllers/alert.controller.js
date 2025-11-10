// src/controllers/alert.controller.js
const AlertModel = require('../models/alert.model');
const logger = require('../config/logger.config');

class AlertController {
  // Get all alerts
  async getAllAlerts(req, res) {
    try {
      const { status, severity, type, limit } = req.query;
      
      const filters = {};
      if (status) filters.status = status;
      if (severity) filters.severity = severity;
      if (type) filters.alert_type = type;
      if (limit) filters.limit = parseInt(limit);

      const alerts = AlertModel.findAll(filters);

      res.json({
        success: true,
        count: alerts.length,
        data: alerts
      });
    } catch (error) {
      logger.error('Error getting alerts:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Get single alert
  async getAlert(req, res) {
    try {
      const { id } = req.params;
      const alert = AlertModel.findById(id);

      if (!alert) {
        return res.status(404).json({
          success: false,
          error: 'Alert not found'
        });
      }

      res.json({
        success: true,
        data: alert
      });
    } catch (error) {
      logger.error('Error getting alert:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Get alert statistics
  async getAlertStats(req, res) {
    try {
      const stats = AlertModel.getStats();

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error('Error getting alert stats:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Update alert
  async updateAlert(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const alert = AlertModel.update(id, updateData);

      res.json({
        success: true,
        message: 'Alert updated successfully',
        data: alert
      });
    } catch (error) {
      logger.error('Error updating alert:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Delete alert
  async deleteAlert(req, res) {
    try {
      const { id } = req.params;
      
      AlertModel.delete(id);

      res.json({
        success: true,
        message: 'Alert deleted successfully'
      });
    } catch (error) {
      logger.error('Error deleting alert:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Mark alert as resolved
  async resolveAlert(req, res) {
    try {
      const { id } = req.params;
      const { resolved_by, remediation_action } = req.body;

      const alert = AlertModel.resolve(id, resolved_by || 'manual', remediation_action || 'marked_resolved');

      res.json({
        success: true,
        message: 'Alert resolved successfully',
        data: alert
      });
    } catch (error) {
      logger.error('Error resolving alert:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new AlertController();