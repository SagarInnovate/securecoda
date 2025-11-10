// src/middleware/auth.middleware.js
const logger = require('../config/logger.config');

// Basic authentication middleware (can be enhanced)
function authMiddleware(req, res, next) {
  // For now, we'll allow all requests
  // In production, implement proper authentication
  
  const apiKey = req.headers['x-api-key'];
  
  if (req.path.startsWith('/api/')) {
    // API routes - check for API key if configured
    const configuredApiKey = process.env.API_KEY;
    
    if (configuredApiKey && apiKey !== configuredApiKey) {
      logger.warn('Unauthorized API access attempt', {
        ip: req.ip,
        path: req.path
      });
      
      return res.status(401).json({
        success: false,
        error: 'Unauthorized - Invalid API key'
      });
    }
  }
  
  next();
}

module.exports = authMiddleware;