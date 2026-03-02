# SecureCoda 🔐

> A Security Monitoring & Remediation System for Coda Workspaces

SecureCoda automatically scans your Coda workspace for security risks — including sensitive data exposure, publicly shared documents, and inactive content — and provides a real-time dashboard with automated remediation capabilities.

---

![SecureCoda Hero Banner](./assets/hero_banner.png)

---

## 🖥️ Screenshots

![Dashboard](./assets/dashboard.png)

![Features Overview](./assets/features.png)

---

## 🚀 Features

- **Automated Security Scanning**
  - Detect inactive documents (90+ days without updates)
  - Identify publicly shared documents
  - Scan tables and pages for sensitive data (passwords, API keys, credit cards, SSNs, JWT tokens, etc.)
  - Monitor external sharing permissions

- **Real-time Dashboard**
  - Comprehensive security overview with alert statistics
  - Recent scan history & trends
  - Auto-refresh capabilities

- **Remediation Actions**
  - Delete documents, tables, or pages
  - Update document permissions (make private)
  - Mark alerts as resolved
  - Full audit trail for all actions

- **REST API**
  - Programmatic access to all features
  - Health checks and scheduler status endpoints

---

## 📋 Prerequisites

- [Node.js 18+](https://nodejs.org/)
- npm or yarn
- A [Coda](https://coda.io) account with an API token

---

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-username/securecoda.git
cd securecoda
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your Coda API token:

```env
CODA_API_TOKEN=your_coda_api_token_here
```

> **How to get your Coda API token:**  
> Go to [coda.io/account](https://coda.io/account) → **API Settings** → Generate a new token.

### 4. Run the application

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The dashboard will be available at **http://localhost:3000**

---

## 🐳 Docker

```bash
# Build the image
docker build -t securecoda .

# Run with environment file
docker run -p 3000:3000 --env-file .env securecoda
```

Or with Docker Compose:

```bash
docker-compose up
```

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/alerts` | List all alerts |
| GET | `/api/alerts/stats` | Alert statistics |
| GET | `/api/alerts/:id` | Get alert by ID |
| PUT | `/api/alerts/:id` | Update alert |
| DELETE | `/api/alerts/:id` | Delete alert |
| POST | `/api/alerts/:id/resolve` | Resolve an alert |
| POST | `/api/remediate/:alertId` | Execute remediation |
| GET | `/api/remediation/logs` | Remediation audit logs |
| POST | `/api/scan` | Trigger manual scan |
| GET | `/api/connection/test` | Test Coda API connection |
| GET | `/api/scheduler/status` | Scheduler status |

---

## ⚙️ Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `NODE_ENV` | `development` | Environment mode |
| `CODA_API_TOKEN` | — | **Required.** Your Coda API token |
| `CODA_API_BASE_URL` | `https://coda.io/apis/v1` | Coda API base URL |
| `SCAN_INTERVAL_MINUTES` | `10` | How often to run automated scans |
| `INACTIVE_DAYS_THRESHOLD` | `90` | Days before a document is considered inactive |
| `ENABLE_SENSITIVE_DATA_SCAN` | `true` | Enable/disable sensitive data detection |
| `ENABLE_PUBLIC_SHARE_DETECTION` | `true` | Enable/disable public document detection |
| `ENABLE_INACTIVE_DOCUMENT_DETECTION` | `true` | Enable/disable inactive document detection |

---

## 🧪 Testing

```bash
npm test
```

---

## 🏗️ Project Structure

```
securecoda/
├── src/
│   ├── config/         # App, DB, logger configuration
│   ├── controllers/    # Request handlers
│   ├── database/       # DB initialization & schema
│   ├── jobs/           # Scan job execution
│   ├── middleware/      # Auth, validation, error handling
│   ├── models/         # Data access layer
│   ├── routes/         # API & dashboard routes
│   ├── services/       # Business logic (Coda API, detection, remediation)
│   └── utils/          # Helpers, patterns, constants
├── views/              # EJS templates
├── public/             # Static assets
├── tests/              # Test suites
├── .env.example        # Environment variable template
├── docker-compose.yml
├── Dockerfile
└── server.js           # Entry point
```

---

## 📄 License

ISC License — see [LICENSE](LICENSE) for details.

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you'd like to change.