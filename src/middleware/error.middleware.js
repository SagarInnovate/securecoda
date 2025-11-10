// src/middleware/error.middleware.js
const logger = require('../config/logger.config');

function errorMiddleware(err, req, res, next) {
  logger.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method
  });

  // Set default error status
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Send error response
  if (req.accepts('html')) {
    // Render error page for HTML requests
    res.status(statusCode).render('pages/error', {
      title: 'Error',
      message: message,
      error: process.env.NODE_ENV === 'development' ? err : {}
    });
  } else {
    // Send JSON for API requests
    res.status(statusCode).json({
      success: false,
      error: message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  }
}

module.exports = errorMiddleware;