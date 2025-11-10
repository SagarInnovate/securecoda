// src/controllers/dashboard.controller.js
const AlertModel = require('../models/alert.model');
const ScanModel = require('../models/scan.model');
const logger = require('../config/logger.config');
const { formatDate } = require('../utils/helpers');

class DashboardController {
  // Render main dashboard
  async renderDashboard(req, res) {
    try {
      const alertStats = AlertModel.getStats();
      const scanStats = ScanModel.getStats();
      const recentAlerts = AlertModel.findAll({ limit: 10, status: 'open' });
      const recentScans = ScanModel.getRecent(5);

      res.render('pages/dashboard', {
        title: 'SecureCoda - Dashboard',
        alertStats,
        scanStats,
        recentAlerts,
        recentScans,
        formatDate
      });
    } catch (error) {
      logger.error('Error rendering dashboard:', error);
      res.status(500).render('pages/error', {
        title: 'Error',
        message: 'Failed to load dashboard',
        error
      });
    }
  }

  // Render alerts page
  async renderAlerts(req, res) {
    try {
      const { status, severity, type } = req.query;
      
      const filters = {};
      if (status) filters.status = status;
      if (severity) filters.severity = severity;
      if (type) filters.alert_type = type;

      const alerts = AlertModel.findAll(filters);
      const alertStats = AlertModel.getStats();

      res.render('pages/alerts', {
        title: 'SecureCoda - Alerts',
        alerts,
        alertStats,
        filters,
        formatDate
      });
    } catch (error) {
      logger.error('Error rendering alerts:', error);
      res.status(500).render('pages/error', {
        title: 'Error',
        message: 'Failed to load alerts',
        error
      });
    }
  }

  // Render alert details
  async renderAlertDetails(req, res) {
    try {
      const { id } = req.params;
      const alert = AlertModel.findById(id);

      if (!alert) {
        return res.status(404).render('pages/error', {
          title: '404',
          message: 'Alert not found'
        });
      }

      res.render('pages/alert-details', {
        title: `Alert #${id}`,
        alert,
        formatDate
      });
    } catch (error) {
      logger.error('Error rendering alert details:', error);
      res.status(500).render('pages/error', {
        title: 'Error',
        message: 'Failed to load alert details',
        error
      });
    }
  }
}

module.exports = new DashboardController();