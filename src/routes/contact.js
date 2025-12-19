import express from 'express';
import ContactController from '../controllers/contactController.js';
import { contactValidationRules, validateContact } from '../validators/contactValidator.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = express.Router();

/**
 * POST /contact
 * Submit contact form
 */
router.post(
  '/',
  contactValidationRules,
  validateContact,
  asyncHandler(ContactController.submitContact)
);

/**
 * GET /contact
 * Get all contact submissions (admin - could add auth later)
 */
router.get(
  '/',
  asyncHandler(ContactController.getAllContacts)
);

export default router;

