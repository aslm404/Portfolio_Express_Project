import { body, validationResult } from 'express-validator';
import config from '../config/index.js';
import { ValidationError } from '../utils/errors.js';

/**
 * Validation rules for resume form
 */
export const resumeValidationRules = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: config.validation.maxNameLength })
    .withMessage(`Full name must be between 2 and ${config.validation.maxNameLength} characters`)
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Full name can only contain letters, spaces, hyphens, and apostrophes'),

  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title/Role is required')
    .isLength({ min: 2, max: config.validation.maxNameLength })
    .withMessage(`Title must be between 2 and ${config.validation.maxNameLength} characters`),

  body('location')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Location must be less than 200 characters'),

  body('phone')
    .optional()
    .trim()
    .matches(/^\+?[\d\s-()]+$/)
    .withMessage('Invalid phone number format'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail()
    .isLength({ max: config.validation.maxEmailLength })
    .withMessage(`Email must be less than ${config.validation.maxEmailLength} characters`),

  body('summary')
    .trim()
    .notEmpty()
    .withMessage('Professional summary is required')
    .isLength({ min: 50, max: config.validation.maxSummaryLength })
    .withMessage(`Summary must be between 50 and ${config.validation.maxSummaryLength} characters`),

  body('skills')
    .optional()
    .trim()
    .isLength({ max: config.validation.maxSkillsLength })
    .withMessage(`Skills must be less than ${config.validation.maxSkillsLength} characters`),

  body('projects')
    .optional()
    .trim()
    .isLength({ max: config.validation.maxProjectsLength })
    .withMessage(`Projects must be less than ${config.validation.maxProjectsLength} characters`),

  body('education')
    .trim()
    .notEmpty()
    .withMessage('Education is required')
    .isLength({ max: config.validation.maxEducationLength })
    .withMessage(`Education must be less than ${config.validation.maxEducationLength} characters`),

  body('certifications')
    .optional()
    .trim()
    .isLength({ max: config.validation.maxCertificationsLength })
    .withMessage(`Certifications must be less than ${config.validation.maxCertificationsLength} characters`),

  body('languages')
    .trim()
    .notEmpty()
    .withMessage('Languages is required')
    .isLength({ max: config.validation.maxLanguagesLength })
    .withMessage(`Languages must be less than ${config.validation.maxLanguagesLength} characters`),

  body('expertise')
    .trim()
    .notEmpty()
    .withMessage('Expertise is required')
    .isLength({ max: config.validation.maxExpertiseLength })
    .withMessage(`Expertise must be less than ${config.validation.maxExpertiseLength} characters`),

  body('linkedin')
    .optional()
    .trim()
    .isURL()
    .withMessage('Invalid LinkedIn URL format')
    .matches(/^https?:\/\/(www\.)?linkedin\.com/)
    .withMessage('LinkedIn URL must be from linkedin.com'),

  body('github')
    .optional()
    .trim()
    .isURL()
    .withMessage('Invalid GitHub URL format')
    .matches(/^https?:\/\/(www\.)?github\.com/)
    .withMessage('GitHub URL must be from github.com'),
];

/**
 * Middleware to check validation results
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export function validateResume(req, res, next) {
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

