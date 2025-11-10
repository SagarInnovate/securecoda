// src/utils/helpers.js
const logger = require('../config/logger.config');

// Format date to readable string
function formatDate(date) {
  if (!date) return 'N/A';
  
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return 'Invalid Date';
    
    return d.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    logger.error('Error formatting date:', error);
    return 'Invalid Date';
  }
}

// Calculate days difference
function daysDifference(date1, date2 = new Date()) {
  try {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffTime = Math.abs(d2 - d1);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  } catch (error) {
    logger.error('Error calculating days difference:', error);
    return 0;
  }
}

// Check if document is inactive
function isDocumentInactive(lastModified, thresholdDays) {
  const days = daysDifference(lastModified);
  return days >= thresholdDays;
}

// Generate unique ID
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Sleep/delay function
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Retry logic for async operations
async function retryAsync(fn, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) throw error;
      logger.warn(`Retry attempt ${i + 1} failed, retrying in ${delay}ms...`);
      await sleep(delay);
    }
  }
}

// Sanitize string for display
function sanitizeString(str, maxLength = 100) {
  if (!str) return '';
  
  let sanitized = String(str).trim();
  
  if (sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength) + '...';
  }
  
  return sanitized;
}

// Parse JSON safely
function safeJsonParse(json, defaultValue = null) {
  try {
    return JSON.parse(json);
  } catch (error) {
    logger.warn('Failed to parse JSON:', error.message);
    return defaultValue;
  }
}

// Chunk array into smaller arrays
function chunkArray(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

// Get severity color for UI
function getSeverityColor(severity) {
  const colors = {
    critical: 'danger',
    high: 'warning',
    medium: 'info',
    low: 'secondary'
  };
  return colors[severity] || 'secondary';
}

// Get severity badge class
function getSeverityBadgeClass(severity) {
  const classes = {
    critical: 'badge-danger',
    high: 'badge-warning',
    medium: 'badge-info',
    low: 'badge-secondary'
  };
  return classes[severity] || 'badge-secondary';
}

// Validate email format
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Extract domain from URL
function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch (error) {
    return null;
  }
}

// Format file size
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Truncate text with ellipsis
function truncate(text, length = 50) {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
}

module.exports = {
  formatDate,
  daysDifference,
  isDocumentInactive,
  generateId,
  sleep,
  retryAsync,
  sanitizeString,
  safeJsonParse,
  chunkArray,
  getSeverityColor,
  getSeverityBadgeClass,
  isValidEmail,
  extractDomain,
  formatFileSize,
  truncate
};