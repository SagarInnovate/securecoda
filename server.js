// server.js
require('dotenv').config();
const app = require('./app');
const logger = require('./src/config/logger.config');
const { initDatabase } = require('./src/database/db');
const schedulerService = require('./src/services/scheduler.service');

const PORT = process.env.PORT || 3000;

// Initialize database
initDatabase()
  .then(() => {
    logger.info('Database initialized successfully');
    
    // Start scheduler
    schedulerService.start();
    logger.info('Scheduler started successfully');
    
    // Start server
    const server = app.listen(PORT, () => {
      logger.info(`SecureCoda server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`Dashboard: http://localhost:${PORT}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM signal received: closing HTTP server');
      schedulerService.stop();
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      logger.info('SIGINT signal received: closing HTTP server');
      schedulerService.stop();
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    });
  })
  .catch((error) => {
    logger.error('Failed to initialize application:', error);
    process.exit(1);
  });