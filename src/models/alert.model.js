// src/models/alert.model.js
const { getDatabase } = require('../database/db');
const logger = require('../config/logger.config');

class AlertModel {
  // Create new alert
  static create(alertData) {
    try {
      const db = getDatabase();
      const detailsJson = JSON.stringify(alertData.details || {});

      const existingStmt = db.prepare(`
        SELECT id FROM alerts
        WHERE alert_type = ?
          AND severity = ?
          AND COALESCE(document_id, '') = COALESCE(?, '')
          AND COALESCE(table_id, '') = COALESCE(?, '')
          AND COALESCE(page_id, '') = COALESCE(?, '')
          AND description = ?
          AND details = ?
          AND status = 'open'
      `);

      const existing = existingStmt.get(
        alertData.alert_type,
        alertData.severity,
        alertData.document_id || null,
        alertData.table_id || null,
        alertData.page_id || null,
        alertData.description,
        detailsJson
      );

      if (existing) {
        logger.info(`Duplicate alert skipped, existing ID: ${existing.id}`);
        return this.findById(existing.id);
      }

      const stmt = db.prepare(`
        INSERT INTO alerts (
          alert_type, severity, document_id, document_name,
          table_id, table_name, page_id, page_name,
          description, details, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const info = stmt.run(
        alertData.alert_type,
        alertData.severity,
        alertData.document_id || null,
        alertData.document_name || null,
        alertData.table_id || null,
        alertData.table_name || null,
        alertData.page_id || null,
        alertData.page_name || null,
        alertData.description,
        detailsJson,
        'open'
      );

      logger.info(`Alert created with ID: ${info.lastInsertRowid}`);
      return this.findById(info.lastInsertRowid);
    } catch (error) {
      logger.error('Error creating alert:', error);
      throw error;
    }
  }

  // Find alert by ID
  static findById(id) {
    try {
      const db = getDatabase();
      const stmt = db.prepare('SELECT * FROM alerts WHERE id = ?');
      const alert = stmt.get(id);
      
      if (alert && alert.details) {
        alert.details = JSON.parse(alert.details);
      }
      
      return alert;
    } catch (error) {
      logger.error('Error finding alert by ID:', error);
      throw error;
    }
  }

  // Get all alerts with filters
  static findAll(filters = {}) {
    try {
      const db = getDatabase();
      let query = 'SELECT * FROM alerts WHERE 1=1';
      const params = [];

      if (filters.status) {
        query += ' AND status = ?';
        params.push(filters.status);
      }

      if (filters.alert_type) {
        query += ' AND alert_type = ?';
        params.push(filters.alert_type);
      }

      if (filters.severity) {
        query += ' AND severity = ?';
        params.push(filters.severity);
      }

      if (filters.document_id) {
        query += ' AND document_id = ?';
        params.push(filters.document_id);
      }

      query += ' ORDER BY detected_at DESC';

      if (filters.limit) {
        query += ' LIMIT ?';
        params.push(filters.limit);
      }

      const stmt = db.prepare(query);
      const alerts = stmt.all(...params);

      return alerts.map(alert => {
        if (alert.details) {
          alert.details = JSON.parse(alert.details);
        }
        return alert;
      });
    } catch (error) {
      logger.error('Error finding alerts:', error);
      throw error;
    }
  }

  // Update alert
  static update(id, updateData) {
    try {
      const db = getDatabase();
      const fields = [];
      const values = [];

      Object.keys(updateData).forEach(key => {
        if (key !== 'id') {
          fields.push(`${key} = ?`);
          values.push(updateData[key]);
        }
      });

      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(id);

      const stmt = db.prepare(`
        UPDATE alerts SET ${fields.join(', ')} WHERE id = ?
      `);

      stmt.run(...values);
      logger.info(`Alert ${id} updated`);
      return this.findById(id);
    } catch (error) {
      logger.error('Error updating alert:', error);
      throw error;
    }
  }

  // Resolve alert
  static resolve(id, resolvedBy, remediationAction) {
    return this.update(id, {
      status: 'resolved',
      resolved_at: new Date().toISOString(),
      resolved_by: resolvedBy,
      remediation_action: remediationAction
    });
  }

  // Get statistics
  static getStats() {
    try {
      const db = getDatabase();
      
      const totalStmt = db.prepare('SELECT COUNT(*) as count FROM alerts');
      const total = totalStmt.get().count;

      const openStmt = db.prepare("SELECT COUNT(*) as count FROM alerts WHERE status = 'open'");
      const open = openStmt.get().count;

      const resolvedStmt = db.prepare("SELECT COUNT(*) as count FROM alerts WHERE status = 'resolved'");
      const resolved = resolvedStmt.get().count;

      const bySeverityStmt = db.prepare(`
        SELECT severity, COUNT(*) as count 
        FROM alerts 
        WHERE status = 'open'
        GROUP BY severity
      `);
      const bySeverity = bySeverityStmt.all();

      const byTypeStmt = db.prepare(`
        SELECT alert_type, COUNT(*) as count 
        FROM alerts 
        WHERE status = 'open'
        GROUP BY alert_type
      `);
      const byType = byTypeStmt.all();

      return {
        total,
        open,
        resolved,
        bySeverity,
        byType
      };
    } catch (error) {
      logger.error('Error getting alert stats:', error);
      throw error;
    }
  }

  // Delete alert
  static delete(id) {
    try {
      const db = getDatabase();
      const stmt = db.prepare('DELETE FROM alerts WHERE id = ?');
      stmt.run(id);
      logger.info(`Alert ${id} deleted`);
      return true;
    } catch (error) {
      logger.error('Error deleting alert:', error);
      throw error;
    }
  }
}

module.exports = AlertModel;