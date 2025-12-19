import sanitizeHtml from 'sanitize-html';

/**
 * Sanitize HTML content
 * Removes potentially dangerous HTML tags and attributes
 * @param {string} dirty - Unsanitized HTML string
 * @param {Object} options - Sanitization options
 * @returns {string} Sanitized HTML string
 */
export function sanitizeHTML(dirty, options = {}) {
  const defaultOptions = {
    allowedTags: [
      'b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'code', 'pre',
    ],
    allowedAttributes: {
      a: ['href', 'title'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: {
      a: ['http', 'https', 'mailto'],
    },
  };

  const sanitizeOptions = { ...defaultOptions, ...options };
  return sanitizeHtml(dirty, sanitizeOptions);
}

/**
 * Sanitize plain text
 * Removes all HTML tags and escapes special characters
 * @param {string} text - Text to sanitize
 * @returns {string} Sanitized plain text
 */
export function sanitizeText(text) {
  if (typeof text !== 'string') {
    return '';
  }
  
  return sanitizeHtml(text, {
    allowedTags: [],
    allowedAttributes: {},
  });
}

/**
 * Sanitize user input for display
 * Escapes HTML entities
 * @param {string} input - User input to sanitize
 * @returns {string} Sanitized input
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') {
    return '';
  }

  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Sanitize filename
 * Removes dangerous characters from filenames
 * @param {string} filename - Filename to sanitize
 * @returns {string} Sanitized filename
 */
export function sanitizeFilename(filename) {
  if (typeof filename !== 'string') {
    return 'file';
  }

  return filename
    .replace(/[^a-z0-9._-]/gi, '_')
    .replace(/_{2,}/g, '_')
    .substring(0, 255);
}

