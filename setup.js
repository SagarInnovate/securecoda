// setup.js
const fs = require('fs');
const path = require('path');

const structure = {
  'src': {
    'config': ['database.js', 'coda.config.js', 'logger.config.js'],
    'controllers': ['dashboard.controller.js', 'alert.controller.js', 'remediation.controller.js'],
    'services': [
      'coda.service.js',
      'document.service.js', 
      'detection.service.js',
      'remediation.service.js',
      'scheduler.service.js'
    ],
    'models': ['alert.model.js', 'scan.model.js'],
    'routes': ['dashboard.routes.js', 'api.routes.js'],
    'middleware': ['auth.middleware.js', 'error.middleware.js', 'validator.middleware.js'],
    'utils': ['patterns.js', 'helpers.js', 'constants.js'],
    'jobs': ['scanner.job.js'],
    'database': ['db.js']
  },
  'views': {
    'pages': ['dashboard.ejs', 'alerts.ejs'],
    'partials': ['header.ejs', 'footer.ejs', 'navbar.ejs', 'alert-card.ejs']
  },
  'public': {
    'css': ['style.css', 'dashboard.css'],
    'js': ['main.js', 'alerts.js'],
    'images': []
  },
  'tests': {
    'unit': ['detection.test.js', 'coda.service.test.js'],
    'integration': ['api.test.js']
  },
  'logs': ['.gitkeep'],
  'scripts': ['seed.js', 'test-coda-connection.js']
};

const rootFiles = [
  'server.js',
  'app.js',
  '.env.example',
  '.env',
  '.gitignore',
  'Dockerfile',
  'docker-compose.yml',
  'README.md',
  '.dockerignore'
];

function createStructure(basePath, structure) {
  Object.keys(structure).forEach(folder => {
    const folderPath = path.join(basePath, folder);
    
    // Create folder
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
      console.log(`✅ Created folder: ${folderPath}`);
    }
    
    const items = structure[folder];
    
    if (Array.isArray(items)) {
      // Create files
      items.forEach(file => {
        const filePath = path.join(folderPath, file);
        if (!fs.existsSync(filePath)) {
          fs.writeFileSync(filePath, '', 'utf8');
          console.log(`📄 Created file: ${filePath}`);
        }
      });
    } else if (typeof items === 'object') {
      // Recursively create nested structure
      createStructure(folderPath, items);
    }
  });
}

function createRootFiles(basePath, files) {
  files.forEach(file => {
    const filePath = path.join(basePath, file);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, '', 'utf8');
      console.log(`📄 Created root file: ${filePath}`);
    }
  });
}

// Create .gitignore content
const gitignoreContent = `node_modules/
logs/*.log
.env
*.log
.DS_Store
coverage/
dist/
build/
.vscode/
.idea/
`;

// Create .dockerignore content
const dockerignoreContent = `node_modules
npm-debug.log
.env
.git
.gitignore
README.md
logs/*.log
`;

// Create .env.example content
const envExampleContent = `# Application
NODE_ENV=development
PORT=3000
LOG_LEVEL=debug

# Coda API
CODA_API_TOKEN=your_coda_api_token_here
CODA_API_BASE_URL=https://coda.io/apis/v1

# Scan Configuration
SCAN_INTERVAL_MINUTES=10
INACTIVE_DAYS_THRESHOLD=90

# Database (SQLite for simplicity)
DB_PATH=./database.sqlite

# Detection Rules
ENABLE_SENSITIVE_DATA_SCAN=true
ENABLE_PUBLIC_SHARE_DETECTION=true
ENABLE_INACTIVE_DOCUMENT_DETECTION=true
`;

console.log('\n🚀 Setting up SecureCoda project structure...\n');

// Create structure
createStructure(__dirname, structure);
createRootFiles(__dirname, rootFiles);

// Write specific file contents
fs.writeFileSync('.gitignore', gitignoreContent);
console.log('📝 Populated .gitignore');

fs.writeFileSync('.dockerignore', dockerignoreContent);
console.log('📝 Populated .dockerignore');

fs.writeFileSync('.env.example', envExampleContent);
console.log('📝 Populated .env.example');

console.log('\n✨ Project structure created successfully!\n');
console.log('📋 Next steps:');
console.log('1. Run: node setup.js (if not done)');
console.log('2. Run: npm install');
console.log('3. Copy .env.example to .env and add your Coda API token');
console.log('4. Start coding! 🎉\n');