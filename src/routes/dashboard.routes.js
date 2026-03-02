// src/routes/dashboard.routes.js
const express = require('express');
const router = express.Router();
const {
  renderDashboard,
  renderAlerts,
  renderAlertDetails
} = require('../controllers/dashboard.controller');

// Dashboard home
router.get('/', renderDashboard);

// Alerts page
router.get('/alerts', renderAlerts);

// Alert details
router.get('/alerts/:id', renderAlertDetails);

module.exports = router;