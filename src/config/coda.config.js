// src/config/coda.config.js
require('dotenv').config();

const codaConfig = {
  apiToken: process.env.CODA_API_TOKEN,
  baseUrl: process.env.CODA_API_BASE_URL || 'https://coda.io/apis/v1',
  timeout: 30000, // 30 seconds
  
  // Scan configuration
  scanIntervalMinutes: parseInt(process.env.SCAN_INTERVAL_MINUTES) || 10,
  inactiveDaysThreshold: parseInt(process.env.INACTIVE_DAYS_THRESHOLD) || 90,
  
  // Detection rules
  enableSensitiveDataScan: process.env.ENABLE_SENSITIVE_DATA_SCAN === 'true',
  enablePublicShareDetection: process.env.ENABLE_PUBLIC_SHARE_DETECTION === 'true',
  enableInactiveDocumentDetection: process.env.ENABLE_INACTIVE_DOCUMENT_DETECTION === 'true',
  
  // API headers
  getHeaders() {
    return {
      'Authorization': `Bearer ${this.apiToken}`,
      'Content-Type': 'application/json'
    };
  },
  
  // Validate configuration
  validate() {
    if (!this.apiToken) {
      throw new Error('CODA_API_TOKEN is not configured in .env file');
    }
    return true;
  }
};

module.exports = codaConfig;