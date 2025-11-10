// src/config/database.js
require('dotenv').config();
const path = require('path');

const databaseConfig = {
  // SQLite database path
  dbPath: process.env.DB_PATH || path.join(__dirname, '../../database.sqlite'),
  
  // Database options
  options: {
    verbose: process.env.NODE_ENV === 'development' ? console.log : null,
    fileMustExist: false
  },
  
  // Schema version for migrations
  schemaVersion: 1
};

module.exports = databaseConfig;