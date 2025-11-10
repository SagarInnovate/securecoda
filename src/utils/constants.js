// src/utils/constants.js

const ALERT_TYPES = {
  INACTIVE_DOCUMENT: 'inactive_document',
  PUBLIC_DOCUMENT: 'public_document',
  SENSITIVE_DATA_TABLE: 'sensitive_data_table',
  SENSITIVE_DATA_PAGE: 'sensitive_data_page',
  EXTERNAL_SHARE: 'external_share'
};

const SEVERITY_LEVELS = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low'
};

const ALERT_STATUS = {
  OPEN: 'open',
  RESOLVED: 'resolved',
  IGNORED: 'ignored'
};

const SCAN_TYPES = {
  FULL: 'full_scan',
  INCREMENTAL: 'incremental_scan',
  MANUAL: 'manual_scan'
};

const REMEDIATION_ACTIONS = {
  DELETE_DOCUMENT: 'delete_document',
  DELETE_TABLE: 'delete_table',
  DELETE_PAGE: 'delete_page',
  UPDATE_PERMISSIONS: 'update_permissions',
  MARK_RESOLVED: 'mark_resolved'
};

module.exports = {
  ALERT_TYPES,
  SEVERITY_LEVELS,
  ALERT_STATUS,
  SCAN_TYPES,
  REMEDIATION_ACTIONS
};