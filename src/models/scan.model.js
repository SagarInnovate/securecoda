// src/models/scan.model.js
const { getDatabase } = require('../database/db');
const logger = require('../config/logger.config');

class ScanModel {
  // Create new scan record
  static create(scanType) {
    try {
      const db = getDatabase();
      const stmt = db.prepare(`
        INSERT INTO scans (scan_type, status, started_at)
        VALUES (?, 'running', CURRENT_TIMESTAMP)
      `);

      const info = stmt.run(scanType);
      logger.info(`Scan started with ID: ${info.lastInsertRowid}`);
      return info.lastInsertRowid;
    } catch (error) {
      logger.error('Error creating scan:', error);
      throw error;
    }
  }

  // Update scan progress
  static updateProgress(id, documentsScanned, alertsGenerated) {
    try {
      const db = getDatabase();
      const stmt = db.prepare(`
        UPDATE scans 
        SET documents_scanned = ?, alerts_generated = ?
        WHERE id = ?
      `);

      stmt.run(documentsScanned, alertsGenerated, id);
    } catch (error) {
      logger.error('Error updating scan progress:', error);
      throw error;
    }
  }

  // Complete scan
  static complete(id, success = true, errorMessage = null) {
    try {
      const db = getDatabase();
      const stmt = db.prepare(`
        UPDATE scans 
        SET status = ?, completed_at = CURRENT_TIMESTAMP, error_message = ?
        WHERE id = ?
      `);

      const status = success ? 'completed' : 'failed';
      stmt.run(status, errorMessage, id);
      logger.info(`Scan ${id} ${status}`);
    } catch (error) {
      logger.error('Error completing scan:', error);
      throw error;
    }
  }

  // Get scan by ID
  static findById(id) {
    try {
      const db = getDatabase();
      const stmt = db.prepare('SELECT * FROM scans WHERE id = ?');
      return stmt.get(id);
    } catch (error) {
      logger.error('Error finding scan:', error);
      throw error;
    }
  }

  // Get recent scans
  static getRecent(limit = 10) {
    try {
      const db = getDatabase();
      const stmt = db.prepare(`
        SELECT * FROM scans 
        ORDER BY started_at DESC 
        LIMIT ?
      `);
      return stmt.all(limit);
    } catch (error) {
      logger.error('Error getting recent scans:', error);
      throw error;
    }
  }

  // Get scan statistics
  static getStats() {
    try {
      const db = getDatabase();
      
      const totalStmt = db.prepare('SELECT COUNT(*) as count FROM scans');
      const total = totalStmt.get().count;

      const lastScanStmt = db.prepare(`
        SELECT * FROM scans 
        ORDER BY started_at DESC 
        LIMIT 1
      `);
      const lastScan = lastScanStmt.get();

      const avgDocumentsStmt = db.prepare(`
        SELECT AVG(documents_scanned) as avg 
        FROM scans 
        WHERE status = 'completed'
      `);
      const avgDocuments = avgDocumentsStmt.get().avg || 0;

      const avgAlertsStmt = db.prepare(`
        SELECT AVG(alerts_generated) as avg 
        FROM scans 
        WHERE status = 'completed'
      `);
      const avgAlerts = avgAlertsStmt.get().avg || 0;

      return {
        totalScans: total,
        lastScan,
        avgDocumentsScanned: Math.round(avgDocuments),
        avgAlertsGenerated: Math.round(avgAlerts)
      };
    } catch (error) {
      logger.error('Error getting scan stats:', error);
      throw error;
    }
  }
}

module.exports = ScanModel;