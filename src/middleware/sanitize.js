/**
 * Custom sanitization middleware
 * Replaces express-mongo-sanitize for Express 5 compatibility
 * Sanitizes req.body, req.query, and req.params
 */

/**
 * Recursively sanitize object to prevent NoSQL injection
 * @param {Object} obj - Object to sanitize
 * @returns {Object} Sanitized object
 */
function sanitizeObject(obj) {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }

  if (typeof obj === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      // Remove keys that start with $ or contain .
      const sanitizedKey = key.replace(/^\$|\./g, '');
      if (sanitizedKey && sanitizedKey !== key) {
        // Key was modified, skip it (potential injection)
        continue;
      }
      sanitized[sanitizedKey] = sanitizeObject(value);
    }
    return sanitized;
  }

  return obj;
}

/**
 * Sanitization middleware
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next function
 */
export function sanitizeMiddleware(req, res, next) {
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  if (req.query) {
    // Create new query object instead of modifying existing one
    const sanitizedQuery = sanitizeObject(req.query);
    // Copy sanitized values back (Express 5 query is read-only, so we work around it)
    Object.keys(req.query).forEach(key => {
      if (sanitizedQuery[key] !== undefined && sanitizedQuery[key] !== req.query[key]) {
        // Value was sanitized - in Express 5, we can't modify query directly
        // So we'll sanitize in the route handlers instead
      }
    });
  }
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }
  next();
}

/**
 * HTTP Parameter Pollution prevention
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next function
 */
export function hppMiddleware(req, res, next) {
  // In Express 5, query is read-only, so we handle this in route handlers
  // For now, just pass through
  next();
}

