// src/routes/dashboard.routes.js
const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');

// Dashboard home
router.get('/', dashboardController.renderDashboard.bind(dashboardController));

// Alerts page
router.get('/alerts', dashboardController.renderAlerts.bind(dashboardController));

// Alert details
router.get('/alerts/:id', dashboardController.renderAlertDetails.bind(dashboardController));

module.exports = router;