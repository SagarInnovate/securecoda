// src/controllers/dashboard.controller.js
const AlertModel = require('../models/alert.model');
const ScanModel = require('../models/scan.model');
const { formatDate } = require('../utils/helpers');

async function renderDashboard(req, res, next) {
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
    next(error);
  }
}

async function renderAlerts(req, res, next) {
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
    next(error);
  }
}

async function renderAlertDetails(req, res, next) {
  try {
    const { id } = req.params;
    const alert = AlertModel.findById(id);

    if (!alert) {
      const notFoundError = new Error('Alert not found');
      notFoundError.statusCode = 404;
      throw notFoundError;
    }

    res.render('pages/alert-details', {
      title: `Alert #${id}`,
      alert,
      formatDate
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  renderDashboard,
  renderAlerts,
  renderAlertDetails
};