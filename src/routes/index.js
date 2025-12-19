import express from 'express';
import HomeController from '../controllers/homeController.js';
import contactRoutes from './contact.js';
import resumeRoutes from './resume.js';

const router = express.Router();

/**
 * Home routes
 */
router.get('/', HomeController.index);
router.get('/about', HomeController.about);
router.get('/resume-form', HomeController.resumeForm);

/**
 * API routes
 */
router.use('/contact', contactRoutes);
router.use('/', resumeRoutes);

export default router;

