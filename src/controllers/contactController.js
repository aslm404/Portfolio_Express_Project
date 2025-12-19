import ContactService from '../services/contactService.js';
import logger from '../config/logger.js';
import AppError from '../utils/errors.js';

/**
 * Contact Controller
 * Handles contact form operations
 */
class ContactController {
  /**
   * Handle contact form submission
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next function
   */
  static async submitContact(req, res, next) {
    try {
      const { name, email, message } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('user-agent');

      // Submit contact
      const contact = await ContactService.submitContact({
        name,
        email,
        message,
        ipAddress,
        userAgent,
      });

      logger.info('Contact form submitted successfully', { id: contact.id, email });

      // Return success response
      res.status(201).json({
        success: true,
        message: 'Thank you for your message! We will get back to you soon.',
        data: {
          id: contact.id,
        },
      });
    } catch (error) {
      logger.error('Contact submission error', { error: error.message });
      next(error);
    }
  }

  /**
   * Get all contact submissions (admin endpoint)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next function
   */
  static async getAllContacts(req, res, next) {
    try {
      const { page = 1, limit = 50 } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);

      const contacts = ContactService.getAllContacts({
        limit: parseInt(limit),
        offset,
      });

      res.json({
        success: true,
        data: contacts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
        },
      });
    } catch (error) {
      logger.error('Failed to fetch contacts', { error: error.message });
      next(error);
    }
  }
}

export default ContactController;

