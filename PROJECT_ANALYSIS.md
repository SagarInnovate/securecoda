# SecureCoda - Complete Project Analysis

## 🎯 **What Problem Does This Project Solve?**

**SecureCoda** is a **Security Monitoring & Remediation System** for Coda workspaces. It addresses critical security concerns by:

1. **Detecting Security Risks**: Automatically scans Coda documents, tables, and pages for:
   - Sensitive data exposure (passwords, API keys, credit cards, SSNs, etc.)
   - Publicly shared documents
   - Inactive documents (potential orphaned resources)
   - External sharing permissions

2. **Automated Remediation**: Provides tools to fix security issues:
   - Delete compromised documents/tables/pages
   - Update document permissions (make private)
   - Mark alerts as resolved

3. **Continuous Monitoring**: Runs scheduled scans to catch security issues proactively

4. **Dashboard & Alerts**: Provides a web interface to view, manage, and act on security alerts

---

## 📁 **File-by-File Breakdown**

### **🚀 Entry Points**

#### **`server.js`**
- **Purpose**: Application entry point and server initialization
- **What it does**:
  - Loads environment variables
  - Initializes SQLite database
  - Starts the scheduler service for automated scans
  - Starts the Express server on port 3000
  - Handles graceful shutdown (SIGTERM/SIGINT)
- **Problem solved**: Orchestrates the entire application startup sequence

#### **`app.js`**
- **Purpose**: Express application configuration
- **What it does**:
  - Sets up security middleware (Helmet for security headers)
  - Configures rate limiting (100 requests per 15 minutes)
  - Enables CORS
  - Configures body parsing (JSON, URL-encoded)
  - Serves static files (CSS, JS, images)
  - Sets up EJS view engine for rendering HTML
  - Registers routes (dashboard and API)
  - Handles 404 errors
  - Error handling middleware
- **Problem solved**: Provides secure, production-ready Express server configuration

#### **`setup.js`**
- **Purpose**: Project structure generator
- **What it does**:
  - Creates directory structure if missing
  - Generates `.gitignore`, `.dockerignore`, `.env.example`
  - Sets up initial project scaffolding
- **Problem solved**: Helps developers quickly set up the project structure

---

### **⚙️ Configuration Files**

#### **`src/config/database.js`**
- **Purpose**: Database configuration
- **What it does**:
  - Defines SQLite database path
  - Sets database options (verbose logging in dev mode)
  - Manages schema version
- **Problem solved**: Centralizes database configuration

#### **`src/config/coda.config.js`**
- **Purpose**: Coda API configuration
- **What it does**:
  - Loads Coda API token from environment
  - Sets API base URL and timeout
  - Configures scan intervals and thresholds
  - Enables/disables detection features
  - Provides API headers with authentication
  - Validates configuration
- **Problem solved**: Manages all Coda API-related settings in one place

#### **`src/config/logger.config.js`**
- **Purpose**: Winston logger configuration
- **What it does**:
  - Creates structured logging with timestamps
  - Logs to console (colored output)
  - Logs to files: `error.log`, `combined.log`, `app.log`
  - Rotates log files (5MB max, 5 files max)
- **Problem solved**: Provides consistent, structured logging across the application

---

### **💾 Database Layer**

#### **`src/database/db.js`**
- **Purpose**: Database initialization and connection management
- **What it does**:
  - Initializes SQLite database connection
  - Creates database tables:
    - `alerts`: Stores security alerts
    - `scans`: Tracks scan execution history
    - `remediation_logs`: Logs all remediation actions
    - `document_cache`: Caches document metadata
  - Creates indexes for performance
  - Provides database instance getter
  - Handles database cleanup
- **Problem solved**: Manages database schema and provides database access

---

### **🔍 Services Layer**

#### **`src/services/coda.service.js`**
- **Purpose**: Coda API client wrapper
- **What it does**:
  - Tests Coda API connection
  - Lists all documents in workspace
  - Gets document details
  - Lists tables and pages in documents
  - Retrieves table rows and page content
  - Deletes documents/tables/pages (remediation)
  - Updates document permissions
  - Gets document sharing permissions
- **Problem solved**: Abstracts Coda API interactions, handles retries, and provides error handling

#### **`src/services/detection.service.js`**
- **Purpose**: Security detection engine
- **What it does**:
  - **`detectInactiveDocuments()`**: Finds documents not updated in 90+ days
  - **`detectPublicDocuments()`**: Identifies publicly published documents
  - **`detectSensitiveDataInTable()`**: Scans table rows for sensitive data patterns
  - **`detectSensitiveDataInPage()`**: Scans page content for sensitive data
  - **`detectExternalSharing()`**: Detects documents shared with external domains
  - **`getHighestSeverity()`**: Determines alert severity from findings
- **Problem solved**: Core security detection logic - identifies all security risks

#### **`src/services/document.service.js`**
- **Purpose**: Document scanning orchestration
- **What it does**:
  - **`scanAllDocuments()`**: Orchestrates full workspace scan
    - Scans for inactive documents
    - Scans for public documents
    - Scans each document's tables and pages for sensitive data
  - **`scanDocument()`**: Scans a single document
    - Scans all tables in document
    - Scans all pages in document
    - Checks document permissions
  - **`getDocumentSummary()`**: Gets document metadata summary
- **Problem solved**: Coordinates the scanning process across multiple documents

#### **`src/services/remediation.service.js`**
- **Purpose**: Security remediation actions
- **What it does**:
  - **`executeRemediation()`**: Executes remediation actions:
    - Delete document/table/page
    - Update document permissions (make private)
    - Mark alert as resolved
  - **`logRemediation()`**: Logs all remediation actions to database
  - **`getRemediationHistory()`**: Retrieves remediation history for an alert
  - **`getAllRemediationLogs()`**: Gets all remediation logs
- **Problem solved**: Provides automated and manual remediation capabilities with audit trail

#### **`src/services/scheduler.service.js`**
- **Purpose**: Automated scanning scheduler
- **What it does**:
  - Starts cron-based scheduler (runs every N minutes)
  - Executes scheduled scans automatically
  - Prevents concurrent scans
  - Tracks scan progress
  - Provides scheduler status
  - Handles graceful shutdown
- **Problem solved**: Enables continuous, automated security monitoring

---

### **📋 Jobs**

#### **`src/jobs/scanner.job.js`**
- **Purpose**: Scan job execution
- **What it does**:
  - **`executeScan()`**: Executes full workspace scan
    - Creates scan record
    - Runs document service scan
    - Saves alerts to database
    - Updates scan status
  - **`executeDocumentScan()`**: Scans a specific document
- **Problem solved**: Encapsulates scan execution logic with proper error handling

---

### **🎮 Controllers**

#### **`src/controllers/dashboard.controller.js`**
- **Purpose**: Dashboard page rendering
- **What it does**:
  - **`renderDashboard()`**: Renders main dashboard with stats and recent alerts
  - **`renderAlerts()`**: Renders alerts page with filtering
  - **`renderAlertDetails()`**: Renders individual alert details
- **Problem solved**: Handles web UI rendering and data presentation

#### **`src/controllers/alert.controller.js`**
- **Purpose**: Alert API endpoints
- **What it does**:
  - **`getAllAlerts()`**: GET `/api/alerts` - List alerts with filters
  - **`getAlert()`**: GET `/api/alerts/:id` - Get single alert
  - **`getAlertStats()`**: GET `/api/alerts/stats` - Get alert statistics
  - **`updateAlert()`**: PUT `/api/alerts/:id` - Update alert
  - **`deleteAlert()`**: DELETE `/api/alerts/:id` - Delete alert
  - **`resolveAlert()`**: POST `/api/alerts/:id/resolve` - Mark alert as resolved
- **Problem solved**: Provides REST API for alert management

#### **`src/controllers/remediation.controller.js`**
- **Purpose**: Remediation and system API endpoints
- **What it does**:
  - **`executeRemediation()`**: POST `/api/remediate/:alertId` - Execute remediation action
  - **`getRemediationHistory()`**: GET `/api/remediation/history/:alertId` - Get remediation history
  - **`getAllRemediationLogs()`**: GET `/api/remediation/logs` - Get all remediation logs
  - **`triggerScan()`**: POST `/api/scan` - Trigger manual scan
  - **`testConnection()`**: GET `/api/connection/test` - Test Coda API connection
  - **`getSchedulerStatus()`**: GET `/api/scheduler/status` - Get scheduler status
- **Problem solved**: Provides API for remediation actions and system management

---

### **📊 Models**

#### **`src/models/alert.model.js`**
- **Purpose**: Alert data access layer
- **What it does**:
  - **`create()`**: Creates new alert in database
  - **`findById()`**: Finds alert by ID
  - **`findAll()`**: Gets alerts with filters (status, severity, type, document_id)
  - **`update()`**: Updates alert fields
  - **`resolve()`**: Marks alert as resolved
  - **`getStats()`**: Gets alert statistics (total, open, resolved, by severity, by type)
  - **`delete()`**: Deletes alert
- **Problem solved**: Provides database abstraction for alert operations

#### **`src/models/scan.model.js`**
- **Purpose**: Scan record data access layer
- **What it does**:
  - **`create()`**: Creates new scan record
  - **`updateProgress()`**: Updates scan progress (documents scanned, alerts generated)
  - **`complete()`**: Marks scan as completed or failed
  - **`findById()`**: Gets scan by ID
  - **`getRecent()`**: Gets recent scans
  - **`getStats()`**: Gets scan statistics (total scans, last scan, averages)
- **Problem solved**: Tracks scan execution history and provides statistics

---

### **🛣️ Routes**

#### **`src/routes/dashboard.routes.js`**
- **Purpose**: Web UI routes
- **Routes**:
  - `GET /` - Dashboard home
  - `GET /alerts` - Alerts page
  - `GET /alerts/:id` - Alert details page
- **Problem solved**: Defines web interface routes

#### **`src/routes/api.routes.js`**
- **Purpose**: REST API routes
- **Routes**:
  - `GET /api/health` - Health check
  - `GET /api/alerts` - List alerts
  - `GET /api/alerts/stats` - Alert statistics
  - `GET /api/alerts/:id` - Get alert
  - `PUT /api/alerts/:id` - Update alert
  - `DELETE /api/alerts/:id` - Delete alert
  - `POST /api/alerts/:id/resolve` - Resolve alert
  - `POST /api/remediate/:alertId` - Execute remediation
  - `GET /api/remediation/history/:alertId` - Remediation history
  - `GET /api/remediation/logs` - All remediation logs
  - `POST /api/scan` - Trigger scan
  - `GET /api/connection/test` - Test connection
  - `GET /api/scheduler/status` - Scheduler status
- **Problem solved**: Defines REST API endpoints with validation middleware

---

### **🛡️ Middleware**

#### **`src/middleware/error.middleware.js`**
- **Purpose**: Global error handler
- **What it does**:
  - Catches all unhandled errors
  - Logs errors with context (URL, method, stack)
  - Returns appropriate error response (HTML or JSON based on request)
  - Shows stack trace in development mode
- **Problem solved**: Provides centralized error handling

#### **`src/middleware/validator.middleware.js`**
- **Purpose**: Request validation
- **What it does**:
  - **`validateAlertId()`**: Validates alert ID parameter
  - **`validateRemediationRequest()`**: Validates remediation action
  - **`validateQueryParams()`**: Validates query parameters (limit, status, severity)
- **Problem solved**: Ensures API requests have valid data before processing

#### **`src/middleware/auth.middleware.js`**
- **Purpose**: Authentication middleware (basic implementation)
- **What it does**:
  - Checks for API key in headers for API routes
  - Validates against configured API key
  - Returns 401 if invalid
- **Problem solved**: Provides basic API authentication (can be enhanced)

---

### **🛠️ Utilities**

#### **`src/utils/patterns.js`**
- **Purpose**: Sensitive data detection patterns
- **What it does**:
  - Defines regex patterns for:
    - Credit card numbers
    - Social Security Numbers (SSN)
    - Email addresses
    - Phone numbers
    - Passwords
    - API keys
    - AWS access/secret keys
    - Private keys
    - IP addresses
    - Bank account numbers
    - JWT tokens
    - Generic secrets
  - **`scanForSensitiveData()`**: Scans text for all patterns
  - **`maskSensitiveData()`**: Masks sensitive data for display
  - **`containsSensitiveData()`**: Checks if text contains sensitive data
- **Problem solved**: Provides pattern matching for sensitive data detection

#### **`src/utils/helpers.js`**
- **Purpose**: Utility functions
- **What it does**:
  - Date formatting
  - Days difference calculation
  - Document inactivity check
  - ID generation
  - Sleep/delay function
  - Retry logic for async operations
  - String sanitization
  - JSON parsing with error handling
  - Array chunking
  - Severity color/badge helpers
  - Email validation
  - Domain extraction
  - File size formatting
  - Text truncation
- **Problem solved**: Provides reusable utility functions across the application

#### **`src/utils/constants.js`**
- **Purpose**: Application constants
- **What it does**:
  - Defines alert types (INACTIVE_DOCUMENT, PUBLIC_DOCUMENT, etc.)
  - Defines severity levels (CRITICAL, HIGH, MEDIUM, LOW)
  - Defines alert statuses (OPEN, RESOLVED, IGNORED)
  - Defines scan types (FULL, INCREMENTAL, MANUAL)
  - Defines remediation actions (DELETE_DOCUMENT, UPDATE_PERMISSIONS, etc.)
- **Problem solved**: Centralizes constants to avoid magic strings

---

## 🔄 **Application Flow**

### **1. Startup Flow**
```
server.js → initDatabase() → schedulerService.start() → app.listen()
```

### **2. Scheduled Scan Flow**
```
Scheduler (cron) → scanner.job.executeScan() → documentService.scanAllDocuments() 
→ detectionService (various detections) → AlertModel.create() → Database
```

### **3. Manual Scan Flow**
```
API Request → remediationController.triggerScan() → scanner.job.executeScan() 
→ (same as scheduled scan)
```

### **4. Alert Remediation Flow**
```
API Request → remediationController.executeRemediation() → remediationService.executeRemediation() 
→ codaService (delete/update) → remediationService.logRemediation() → AlertModel.resolve()
```

### **5. Dashboard View Flow**
```
Browser Request → dashboardController.renderDashboard() → AlertModel.getStats() 
→ ScanModel.getStats() → Render EJS template → HTML Response
```

---

## 🎯 **Key Features & Benefits**

1. **Automated Security Scanning**: Continuously monitors Coda workspace for security issues
2. **Sensitive Data Detection**: Uses regex patterns to find 12+ types of sensitive data
3. **Remediation Actions**: Can automatically or manually fix security issues
4. **Audit Trail**: Logs all remediation actions for compliance
5. **Dashboard UI**: Visual interface to view and manage alerts
6. **REST API**: Programmatic access to all features
7. **Scheduled Scans**: Runs automatically at configurable intervals
8. **Error Handling**: Comprehensive error handling and logging
9. **Security**: Rate limiting, CORS, Helmet security headers
10. **Scalable**: SQLite database with proper indexing

---

## 📊 **Database Schema**

- **alerts**: Stores security alerts with metadata
- **scans**: Tracks scan execution history
- **remediation_logs**: Audit trail of all remediation actions
- **document_cache**: Caches document metadata for performance

---

## 🔐 **Security Features**

1. **Rate Limiting**: Prevents API abuse
2. **Helmet**: Security headers (XSS protection, etc.)
3. **Input Validation**: Validates all API inputs
4. **Error Handling**: Doesn't leak sensitive info in errors
5. **Logging**: Comprehensive audit logging
6. **API Key Auth**: Basic authentication for API routes

---

This system solves the critical problem of **monitoring and securing Coda workspaces** by automatically detecting security risks and providing tools to remediate them, all while maintaining a complete audit trail.



