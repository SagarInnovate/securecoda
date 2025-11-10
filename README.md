# SecureCoda - Security Monitoring & Remediation System

A comprehensive security monitoring and remediation system for Coda workspaces. This system identifies security risks such as inactive documents, publicly shared content, and sensitive data exposure, providing automated remediation capabilities through an intuitive dashboard.

## 🚀 Features

- **Automated Security Scanning**
  - Detect inactive documents (90+ days without updates)
  - Identify publicly shared documents
  - Scan tables for sensitive data (passwords, API keys, credit cards, SSNs, etc.)
  - Analyze page content for data exposure
  - Monitor external sharing permissions

- **Real-time Dashboard**
  - Comprehensive security overview
  - Alert statistics and trends
  - Recent scan history
  - Auto-refresh capabilities

- **Remediation Actions**
  - Delete documents, tables, or pages
  - Update document permissions
  - Mark alerts as resolved
  - Audit trail for all actions

- **Modern UI**
  - Professional Tailwind CSS design
  - Responsive layout
  - Interactive alerts management
  - Real-time notifications

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Coda API token (free account)

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd securecoda