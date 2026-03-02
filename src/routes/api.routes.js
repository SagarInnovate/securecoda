// src/routes/api.routes.js
const express = require('express');
const router = express.Router();
const {
  getAllAlerts,
  getAlertStats,
  getAlert,
  updateAlert,
  deleteAlert,
  resolveAlert
} = require('../controllers/alert.controller');
const {
  executeRemediation,
  getRemediationHistory,
  getAllRemediationLogs,
  triggerScan,
  testConnection,
  getSchedulerStatus
} = require('../controllers/remediation.controller');
const { validate } = require('../middleware/validator.middleware');

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

// Alert routes
router.get('/alerts', validate, getAllAlerts);

router.get('/alerts/stats', getAlertStats);

router.get('/alerts/:id', validate, getAlert);

router.put('/alerts/:id', validate, updateAlert);

router.delete('/alerts/:id', validate, deleteAlert);

router.post('/alerts/:id/resolve', validate, resolveAlert);

// Remediation routes
router.post('/remediate/:alertId', validate, executeRemediation);

router.get('/remediation/history/:alertId', validate, getRemediationHistory);

router.get('/remediation/logs', validate, getAllRemediationLogs);

// System routes
router.post('/scan', triggerScan);

router.get('/connection/test', testConnection);

router.get('/scheduler/status', getSchedulerStatus);

module.exports = router;