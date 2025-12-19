import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import config from '../config/index.js';
import { sanitizeMiddleware, hppMiddleware } from './sanitize.js';

/**
 * Security middleware configuration
 * Applies multiple security layers to the Express app
 */
export function setupSecurityMiddleware(app) {
  // Helmet - Set various HTTP headers for security
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: [
            "'self'",
            "'unsafe-inline'",
            'https://cdn.jsdelivr.net',
            'https://cdnjs.cloudflare.com',
            'https://fonts.googleapis.com',
          ],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'",
            'https://cdn.jsdelivr.net',
            'https://unpkg.com',
          ],
          fontSrc: [
            "'self'",
            'https://fonts.gstatic.com',
            'https://cdn.jsdelivr.net',
          ],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'"],
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  // Rate limiting - General API routes
  const generalLimiter = rateLimit({
    windowMs: config.security.rateLimit.windowMs,
    max: config.security.rateLimit.maxRequests,
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Rate limiting - PDF generation (more restrictive)
  const pdfLimiter = rateLimit({
    windowMs: config.security.rateLimit.windowMs,
    max: config.security.rateLimit.pdfMaxRequests,
    message: 'Too many PDF generation requests, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Apply general rate limiting to all routes
  app.use(generalLimiter);

  // Custom sanitization (Express 5 compatible)
  app.use(sanitizeMiddleware);

  // HTTP Parameter Pollution prevention (Express 5 compatible)
  app.use(hppMiddleware);

  // Return rate limiters for specific routes
  return {
    generalLimiter,
    pdfLimiter,
  };
}

/**
 * Get PDF rate limiter (for use in specific routes)
 * @returns {Object} Rate limiter middleware
 */
export function getPDFRateLimiter() {
  return rateLimit({
    windowMs: config.security.rateLimit.windowMs,
    max: config.security.rateLimit.pdfMaxRequests,
    message: 'Too many PDF generation requests, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  });
}

