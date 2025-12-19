import express from 'express';
import ResumeController from '../controllers/resumeController.js';
import { resumeValidationRules, validateResume } from '../validators/resumeValidator.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { getPDFRateLimiter } from '../middleware/security.js';

const router = express.Router();

// Get PDF rate limiter (more restrictive)
const pdfLimiter = getPDFRateLimiter();

/**
 * POST /submit-resume
 * Generate and download resume PDF
 */
router.post(
  '/submit-resume',
  pdfLimiter,
  resumeValidationRules,
  validateResume,
  asyncHandler(ResumeController.submitResume)
);

export default router;

