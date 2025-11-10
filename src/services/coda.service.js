// src/services/coda.service.js
const axios = require('axios');
const codaConfig = require('../config/coda.config');
const logger = require('../config/logger.config');
const { retryAsync } = require('../utils/helpers');

class CodaService {
  constructor() {
    this.baseUrl = codaConfig.baseUrl;
    this.headers = codaConfig.getHeaders();
    this.client = axios.create({
      baseURL: this.baseUrl,
      headers: this.headers,
      timeout: codaConfig.timeout
    });
  }

  // Test connection
  async testConnection() {
    try {
      const response = await this.client.get('/whoami');
      logger.info('Coda API connection successful');
      return {
        success: true,
        user: response.data
      };
    } catch (error) {
      logger.error('Coda API connection failed:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // List all documents
  async listDocuments() {
    try {
      const response = await retryAsync(() => this.client.get('/docs'));
      logger.info(`Retrieved ${response.data.items.length} documents`);
      return response.data.items;
    } catch (error) {
      logger.error('Error listing documents:', error.message);
      throw error;
    }
  }

  // Get document details
  async getDocument(docId) {
    try {
      const response = await this.client.get(`/docs/${docId}`);
      return response.data;
    } catch (error) {
      logger.error(`Error getting document ${docId}:`, error.message);
      throw error;
    }
  }

  // List tables in a document
  async listTables(docId) {
    try {
      const response = await this.client.get(`/docs/${docId}/tables`);
      logger.info(`Retrieved ${response.data.items.length} tables from document ${docId}`);
      return response.data.items;
    } catch (error) {
      logger.error(`Error listing tables for document ${docId}:`, error.message);
      throw error;
    }
  }

  // Get table rows
  async getTableRows(docId, tableId, limit = 100) {
    try {
      const response = await this.client.get(`/docs/${docId}/tables/${tableId}/rows`, {
        params: { limit }
      });
      return response.data.items;
    } catch (error) {
      logger.error(`Error getting rows for table ${tableId}:`, error.message);
      throw error;
    }
  }

  // List pages in a document
  async listPages(docId) {
    try {
      const response = await this.client.get(`/docs/${docId}/pages`);
      logger.info(`Retrieved ${response.data.items.length} pages from document ${docId}`);
      return response.data.items;
    } catch (error) {
      logger.error(`Error listing pages for document ${docId}:`, error.message);
      throw error;
    }
  }

  // Get page content
  async getPageContent(docId, pageId) {
    try {
      const response = await this.client.get(`/docs/${docId}/pages/${pageId}`, {
        params: { outputFormat: 'html' }
      });
      return response.data;
    } catch (error) {
      logger.error(`Error getting content for page ${pageId}:`, error.message);
      throw error;
    }
  }

  // Delete document (remediation)
  async deleteDocument(docId) {
    try {
      await this.client.delete(`/docs/${docId}`);
      logger.info(`Document ${docId} deleted successfully`);
      return { success: true };
    } catch (error) {
      logger.error(`Error deleting document ${docId}:`, error.message);
      throw error;
    }
  }

  // Delete table (remediation)
  async deleteTable(docId, tableId) {
    try {
      await this.client.delete(`/docs/${docId}/tables/${tableId}`);
      logger.info(`Table ${tableId} deleted successfully`);
      return { success: true };
    } catch (error) {
      logger.error(`Error deleting table ${tableId}:`, error.message);
      throw error;
    }
  }

  // Delete page (remediation)
  async deletePage(docId, pageId) {
    try {
      await this.client.delete(`/docs/${docId}/pages/${pageId}`);
      logger.info(`Page ${pageId} deleted successfully`);
      return { success: true };
    } catch (error) {
      logger.error(`Error deleting page ${pageId}:`, error.message);
      throw error;
    }
  }

  // Update document permissions
  async updateDocumentPermissions(docId, isPublished = false) {
    try {
      const response = await this.client.patch(`/docs/${docId}`, {
        isPublished
      });
      logger.info(`Document ${docId} permissions updated`);
      return response.data;
    } catch (error) {
      logger.error(`Error updating permissions for document ${docId}:`, error.message);
      throw error;
    }
  }

  // Get document permissions/sharing info
  async getDocumentPermissions(docId) {
    try {
      const response = await this.client.get(`/docs/${docId}/acl/permissions`);
      return response.data;
    } catch (error) {
      logger.error(`Error getting permissions for document ${docId}:`, error.message);
      // This might not be available in all Coda plans
      return null;
    }
  }
}

module.exports = new CodaService();