// src/utils/patterns.js

// Sensitive data patterns for detection
const SENSITIVE_PATTERNS = {
  // Credit card numbers (supports Visa, MasterCard, Amex, Discover)
  CREDIT_CARD: {
    pattern: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
    name: 'Credit Card Number',
    severity: 'critical'
  },

  // Social Security Numbers (US)
  SSN: {
    pattern: /\b\d{3}-\d{2}-\d{4}\b/g,
    name: 'Social Security Number',
    severity: 'critical'
  },

  // Email addresses
  EMAIL: {
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    name: 'Email Address',
    severity: 'medium'
  },

  // Phone numbers (various formats)
  PHONE: {
    pattern: /\b(?:\+\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}\b/g,
    name: 'Phone Number',
    severity: 'low'
  },

  // Passwords (common keywords)
  PASSWORD: {
    pattern: /\b(?:password|passwd|pwd|pass)\s*[:=]\s*[\w!@#$%^&*()]+/gi,
    name: 'Password',
    severity: 'critical'
  },

  // API Keys (generic pattern)
  API_KEY: {
    pattern: /\b(?:api[_-]?key|apikey|api[_-]?secret)\s*[:=]\s*['"]?[\w-]{20,}['"]?/gi,
    name: 'API Key',
    severity: 'critical'
  },

  // AWS Access Keys
  AWS_ACCESS_KEY: {
    pattern: /\b(AKIA[0-9A-Z]{16})\b/g,
    name: 'AWS Access Key',
    severity: 'critical'
  },

  // AWS Secret Keys
  AWS_SECRET_KEY: {
    pattern: /\b([A-Za-z0-9/+=]{40})\b/g,
    name: 'AWS Secret Key',
    severity: 'critical'
  },

  // Private Keys
  PRIVATE_KEY: {
    pattern: /-----BEGIN (?:RSA |EC |DSA )?PRIVATE KEY-----/g,
    name: 'Private Key',
    severity: 'critical'
  },

  // IP Addresses (IPv4)
  IP_ADDRESS: {
    pattern: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
    name: 'IP Address',
    severity: 'low'
  },

  // Bank Account Numbers (generic 8-17 digits)
  BANK_ACCOUNT: {
    pattern: /\b\d{8,17}\b/g,
    name: 'Potential Bank Account',
    severity: 'high'
  },

  // JWT Tokens
  JWT_TOKEN: {
    pattern: /\beyJ[A-Za-z0-9-_=]+\.eyJ[A-Za-z0-9-_=]+\.[A-Za-z0-9-_.+/=]+\b/g,
    name: 'JWT Token',
    severity: 'high'
  },

  // Generic Secrets
  GENERIC_SECRET: {
    pattern: /\b(?:secret|token|bearer)\s*[:=]\s*['"]?[\w-]{20,}['"]?/gi,
    name: 'Generic Secret',
    severity: 'high'
  }
};

// Scan text for sensitive data
function scanForSensitiveData(text) {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const findings = [];

  Object.keys(SENSITIVE_PATTERNS).forEach(patternKey => {
    const pattern = SENSITIVE_PATTERNS[patternKey];
    const matches = text.match(pattern.pattern);

    if (matches && matches.length > 0) {
      // Remove duplicates
      const uniqueMatches = [...new Set(matches)];
      
      findings.push({
        type: patternKey,
        name: pattern.name,
        severity: pattern.severity,
        count: uniqueMatches.length,
        samples: uniqueMatches.slice(0, 3), // Only include first 3 samples
        masked: uniqueMatches.slice(0, 3).map(m => maskSensitiveData(m))
      });
    }
  });

  return findings;
}

// Mask sensitive data for display
function maskSensitiveData(data) {
  if (!data) return '';
  
  const str = String(data);
  
  if (str.length <= 4) {
    return '*'.repeat(str.length);
  }
  
  // Show first 2 and last 2 characters
  const visible = 2;
  const start = str.substring(0, visible);
  const end = str.substring(str.length - visible);
  const masked = '*'.repeat(Math.max(0, str.length - (visible * 2)));
  
  return `${start}${masked}${end}`;
}

// Check if text contains any sensitive data
function containsSensitiveData(text) {
  if (!text || typeof text !== 'string') {
    return false;
  }

  return Object.values(SENSITIVE_PATTERNS).some(pattern => {
    return pattern.pattern.test(text);
  });
}

module.exports = {
  SENSITIVE_PATTERNS,
  scanForSensitiveData,
  maskSensitiveData,
  containsSensitiveData
};