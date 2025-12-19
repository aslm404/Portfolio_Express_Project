import express from 'express';
import bodyParser from 'body-parser';
import compression from 'compression';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import config from './src/config/index.js';
import { initDatabase, closeDatabase } from './src/config/database.js';
import { initEmailTransporter, verifyEmailConfig } from './src/config/email.js';
import logger from './src/config/logger.js';
import { setupSecurityMiddleware } from './src/middleware/security.js';
import { setupRequestLogger } from './src/middleware/requestLogger.js';
import { errorHandler, notFoundHandler } from './src/middleware/errorHandler.js';
import routes from './src/routes/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// View engine setup
app.set('view engine', 'ejs');
app.set('views', join(__dirname, 'views'));

// Static files
app.use(express.static(join(__dirname, 'public')));

// Body parser middleware
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use(bodyParser.json({ limit: '10mb' }));

// Compression middleware
app.use(compression());

// Request logging
app.use(setupRequestLogger());

// Security middleware
setupSecurityMiddleware(app);

// Routes
app.use('/', routes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// 404 handler
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// Initialize services
async function initializeApp() {
  try {
    // Initialize database
    initDatabase();
    logger.info('Database initialized');

    // Initialize email (non-blocking, will log warning if fails)
    try {
      initEmailTransporter();
      await verifyEmailConfig();
      logger.info('Email service initialized');
    } catch (error) {
      logger.warn('Email service not configured properly', { error: error.message });
    }

    // Start server
    const server = app.listen(config.port, () => {
      logger.info(`Server started successfully`, {
        port: config.port,
        environment: config.nodeEnv,
        appName: config.appName,
      });
      console.log(`✅ ${config.appName} listening on http://localhost:${config.port}`);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      logger.info(`${signal} received, shutting down gracefully...`);
      
      server.close(() => {
        logger.info('HTTP server closed');
        
        // Close database connection
        closeDatabase();
        
        logger.info('Shutdown complete');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err) => {
      logger.error('Unhandled Promise Rejection', { error: err.message, stack: err.stack });
      shutdown('unhandledRejection');
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (err) => {
      logger.error('Uncaught Exception', { error: err.message, stack: err.stack });
      shutdown('uncaughtException');
    });

  } catch (error) {
    logger.error('Failed to initialize application', { error: error.message, stack: error.stack });
    process.exit(1);
  }
}

// Start the application
initializeApp();

export default app;
