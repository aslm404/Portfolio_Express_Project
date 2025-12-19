import { body, validationResult } from 'express-validator';
import config from '../config/index.js';
import { ValidationError } from '../utils/errors.js';

/**
 * Validation rules for contact form
 */
export const contactValidationRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: config.validation.maxNameLength })
    .withMessage(`Name must be between 2 and ${config.validation.maxNameLength} characters`)
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Name can only contain letters, spaces, hyphens, and apostrophes'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail()
    .isLength({ max: config.validation.maxEmailLength })
    .withMessage(`Email must be less than ${config.validation.maxEmailLength} characters`),

  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 10, max: config.validation.maxMessageLength })
    .withMessage(`Message must be between 10 and ${config.validation.maxMessageLength} characters`),
];

/**
 * Middleware to check validation results
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export function validateContact(req, res, next) {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => ({
      field: err.path,
      message: err.msg,
    }));
    
    return next(new ValidationError('Validation failed', errorMessages));
  }
  
  next();
}

