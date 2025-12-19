import morgan from 'morgan';
import config from '../config/index.js';
import logger from '../config/logger.js';

/**
 * Request logging middleware
 * Logs HTTP requests using Morgan
 */
export function setupRequestLogger() {
  // Custom token for request ID (if needed in future)
  morgan.token('request-id', (req) => req.id || '-');

  // Development format
  const devFormat = ':method :url :status :response-time ms - :res[content-length]';

  // Production format (more detailed)
  const prodFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent"';

  // Create stream for Winston
  const stream = {
    write: (message) => {
      logger.http(message.trim());
    },
  };

  // Return appropriate format based on environment
  return morgan(config.nodeEnv === 'production' ? prodFormat : devFormat, {
    stream,
    skip: (req, res) => {
      // Skip logging for health checks in production
      return config.nodeEnv === 'production' && req.url === '/health';
    },
  });
}

