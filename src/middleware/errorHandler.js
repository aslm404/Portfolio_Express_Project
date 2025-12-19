import config from '../config/index.js';
import logger from '../config/logger.js';
import AppError from '../utils/errors.js';

/**
 * Global error handling middleware
 * Handles all errors in the application
 */
export function errorHandler(err, req, res, next) {
  let error = { ...err };
  error.message = err.message;

  // Log error
  logger.error('Error occurred', {
    message: error.message,
    stack: error.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
  });

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = new AppError(message, 404);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = new AppError(message, 400);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = new AppError(message, 400);
  }

  // Express validator errors
  if (err.type === 'validation') {
    error = new AppError(err.message, 400);
  }

  // Default to 500 server error
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  // Send error response
  // If request expects JSON (API request), send JSON response
  if (req.headers.accept && req.headers.accept.includes('application/json')) {
    if (config.nodeEnv === 'development') {
      return res.status(statusCode).json({
        success: false,
        error: message,
        stack: error.stack,
      });
    } else {
      return res.status(statusCode).json({
        success: false,
        error: statusCode === 500 ? 'Internal Server Error' : message,
      });
    }
  }

  // Otherwise, render error page
  if (statusCode === 404) {
    return res.status(404).render('errors/404');
  }
  
  if (statusCode === 500) {
    return res.status(500).render('errors/500');
  }

  // Generic error page
  res.status(statusCode).render('errors/error', {
    statusCode,
    message,
    error: config.nodeEnv === 'development' ? error.stack : undefined,
  });
}

/**
 * Handle 404 errors
 */
export function notFoundHandler(req, res, next) {
  const error = new AppError(`Not found - ${req.originalUrl}`, 404);
  next(error);
}

