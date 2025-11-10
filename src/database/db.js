// src/database/db.js
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const databaseConfig = require('../config/database');
const logger = require('../config/logger.config');

let db = null;

// Initialize database
function initDatabase() {
  return new Promise((resolve, reject) => {
    try {
      // Ensure directory exists
      const dbDir = path.dirname(databaseConfig.dbPath);
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
      }

      // Create database connection
      db = new Database(databaseConfig.dbPath, databaseConfig.options);
      db.pragma('journal_mode = WAL');
      
      logger.info(`Database connected: ${databaseConfig.dbPath}`);
      
      // Create tables
      createTables();
      
      resolve(db);
    } catch (error) {
      logger.error('Database initialization error:', error);
      reject(error);
    }
  });
}

// Create database tables
function createTables() {
  const createAlertsTable = `
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      alert_type TEXT NOT NULL,
      severity TEXT NOT NULL,
      document_id TEXT,
      document_name TEXT,
      table_id TEXT,
      table_name TEXT,
      page_id TEXT,
      page_name TEXT,
      description TEXT NOT NULL,
      details TEXT,
      status TEXT DEFAULT 'open',
      detected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      resolved_at DATETIME,
      resolved_by TEXT,
      remediation_action TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const createScansTable = `
    CREATE TABLE IF NOT EXISTS scans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scan_type TEXT NOT NULL,
      status TEXT NOT NULL,
      documents_scanned INTEGER DEFAULT 0,
      alerts_generated INTEGER DEFAULT 0,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      completed_at DATETIME,
      error_message TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const createRemediationLogsTable = `
    CREATE TABLE IF NOT EXISTS remediation_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      alert_id INTEGER NOT NULL,
      action_type TEXT NOT NULL,
      status TEXT NOT NULL,
      executed_by TEXT,
      executed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      error_message TEXT,
      details TEXT,
      FOREIGN KEY (alert_id) REFERENCES alerts(id)
    )
  `;

  const createDocumentCacheTable = `
    CREATE TABLE IF NOT EXISTS document_cache (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      document_id TEXT UNIQUE NOT NULL,
      document_name TEXT,
      owner_email TEXT,
      created_at_coda DATETIME,
      updated_at_coda DATETIME,
      last_scanned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      metadata TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  try {
    db.exec(createAlertsTable);
    db.exec(createScansTable);
    db.exec(createRemediationLogsTable);
    db.exec(createDocumentCacheTable);
    
    // Create indexes
    db.exec('CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts(status)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_alerts_type ON alerts(alert_type)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_scans_status ON scans(status)');
    
    logger.info('Database tables created successfully');
  } catch (error) {
    logger.error('Error creating tables:', error);
    throw error;
  }
}

// Get database instance
function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

// Close database connection
function closeDatabase() {
  if (db) {
    db.close();
    logger.info('Database connection closed');
  }
}

module.exports = {
  initDatabase,
  getDatabase,
  closeDatabase
};