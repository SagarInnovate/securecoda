// src/routes/api.routes.js
const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alert.controller');
const remediationController = require('../controllers/remediation.controller');
const validatorMiddleware = require('../middleware/validator.middleware');

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

// Alert routes
router.get('/alerts', 
  validatorMiddleware.validateQueryParams.bind(validatorMiddleware),
  alertController.getAllAlerts.bind(alertController)
);

router.get('/alerts/stats', 
  alertController.getAlertStats.bind(alertController)
);

router.get('/alerts/:id', 
  validatorMiddleware.validateAlertId.bind(validatorMiddleware),
  alertController.getAlert.bind(alertController)
);

router.put('/alerts/:id', 
  validatorMiddleware.validateAlertId.bind(validatorMiddleware),
  alertController.updateAlert.bind(alertController)
);

router.delete('/alerts/:id', 
  validatorMiddleware.validateAlertId.bind(validatorMiddleware),
  alertController.deleteAlert.bind(alertController)
);

router.post('/alerts/:id/resolve', 
  validatorMiddleware.validateAlertId.bind(validatorMiddleware),
  alertController.resolveAlert.bind(alertController)
);

// Remediation routes
router.post('/remediate/:alertId', 
  validatorMiddleware.validateAlertId.bind(validatorMiddleware),
  validatorMiddleware.validateRemediationRequest.bind(validatorMiddleware),
  remediationController.executeRemediation.bind(remediationController)
);

router.get('/remediation/history/:alertId', 
  validatorMiddleware.validateAlertId.bind(validatorMiddleware),
  remediationController.getRemediationHistory.bind(remediationController)
);

router.get('/remediation/logs', 
  remediationController.getAllRemediationLogs.bind(remediationController)
);

// System routes
router.post('/scan', 
  remediationController.triggerScan.bind(remediationController)
);

router.get('/connection/test', 
  remediationController.testConnection.bind(remediationController)
);

router.get('/scheduler/status', 
  remediationController.getSchedulerStatus.bind(remediationController)
);

module.exports = router;