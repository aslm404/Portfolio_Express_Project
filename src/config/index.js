import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '../../.env') });

/**
 * Application configuration
 * Centralized configuration management
 */
const config = {
  // Server configuration
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  appName: process.env.APP_NAME || 'MyPortfolio',
  appUrl: process.env.APP_URL || 'http://localhost:3000',

  // Database configuration
  database: {
    path: process.env.DATABASE_PATH || './database/portfolio.sqlite',
  },

  // Email configuration
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'noreply@portfolio.com',
    to: process.env.EMAIL_TO || 'admin@portfolio.com',
  },

  // Security configuration
  security: {
    sessionSecret: process.env.SESSION_SECRET || 'change-this-secret-in-production',
    rateLimit: {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
      maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
      pdfMaxRequests: parseInt(process.env.RATE_LIMIT_PDF_MAX_REQUESTS || '10', 10),
    },
  },

  // Validation limits
  validation: {
    maxNameLength: 100,
    maxEmailLength: 255,
    maxMessageLength: 2000,
    maxSummaryLength: 1000,
    maxSkillsLength: 5000,
    maxProjectsLength: 10000,
    maxEducationLength: 5000,
    maxCertificationsLength: 2000,
    maxLanguagesLength: 200,
    maxExpertiseLength: 1000,
  },
};

// Validate required environment variables in production
if (config.nodeEnv === 'production') {
  const required = ['SMTP_USER', 'SMTP_PASS', 'SESSION_SECRET'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

export default config;

