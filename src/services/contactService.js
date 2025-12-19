import Contact from '../models/Contact.js';
import { getEmailTransporter } from '../config/email.js';
import config from '../config/index.js';
import logger from '../config/logger.js';
import { sanitizeText } from '../utils/sanitize.js';

/**
 * Contact service
 * Handles business logic for contact form submissions
 */
class ContactService {
  /**
   * Process contact form submission
   * @param {Object} data - Contact form data
   * @param {string} data.name - Contact name
   * @param {string} data.email - Contact email
   * @param {string} data.message - Contact message
   * @param {string} data.ipAddress - IP address
   * @param {string} data.userAgent - User agent
   * @returns {Promise<Object>} Created contact record
   */
  static async submitContact(data) {
    try {
      // Sanitize input
      const sanitizedData = {
        name: sanitizeText(data.name),
        email: data.email.toLowerCase().trim(), // Email is already validated
        message: sanitizeText(data.message),
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      };

      // Save to database
      const contact = Contact.create(sanitizedData);

      // Send email notification (async, don't wait for it)
      this.sendContactEmail(sanitizedData).catch(err => {
        logger.error('Failed to send contact email', { error: err.message });
      });

      return contact;
    } catch (error) {
      logger.error('Contact submission failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Send email notification for contact submission
   * @param {Object} contactData - Contact data
   * @returns {Promise<Object>} Email send result
   */
  static async sendContactEmail(contactData) {
    try {
      const transporter = getEmailTransporter();

      const mailOptions = {
        from: config.email.from,
        to: config.email.to,
        subject: `New Contact Form Submission from ${contactData.name}`,
        text: `
New contact form submission:

Name: ${contactData.name}
Email: ${contactData.email}
Message: ${contactData.message}

Submitted at: ${new Date().toISOString()}
        `.trim(),
        html: `
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${contactData.name}</p>
          <p><strong>Email:</strong> ${contactData.email}</p>
          <p><strong>Message:</strong></p>
          <p>${contactData.message.replace(/\n/g, '<br>')}</p>
          <hr>
          <p><small>Submitted at: ${new Date().toISOString()}</small></p>
        `,
      };

      const info = await transporter.sendMail(mailOptions);
      logger.info('Contact email sent', { messageId: info.messageId });
      return info;
    } catch (error) {
      logger.error('Failed to send contact email', { error: error.message });
      throw error;
    }
  }

  /**
   * Get all contact submissions
   * @param {Object} options - Query options
   * @returns {Array} Array of contact records
   */
  static getAllContacts(options = {}) {
    return Contact.findAll(options);
  }

  /**
   * Get contact by ID
   * @param {number} id - Contact ID
   * @returns {Object|null} Contact record or null
   */
  static getContactById(id) {
    return Contact.findById(id);
  }
}

export default ContactService;

