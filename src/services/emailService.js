import { getEmailTransporter } from '../config/email.js';
import config from '../config/index.js';
import logger from '../config/logger.js';

/**
 * Email service
 * Handles email sending operations
 */
class EmailService {
  /**
   * Send email
   * @param {Object} options - Email options
   * @param {string|Array} options.to - Recipient email(s)
   * @param {string} options.subject - Email subject
   * @param {string} options.text - Plain text content
   * @param {string} options.html - HTML content (optional)
   * @returns {Promise<Object>} Email send result
   */
  static async sendEmail(options) {
    try {
      const transporter = getEmailTransporter();

      const mailOptions = {
        from: config.email.from,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html || options.text,
      };

      const info = await transporter.sendMail(mailOptions);
      logger.info('Email sent successfully', { 
        messageId: info.messageId,
        to: options.to,
      });
      return info;
    } catch (error) {
      logger.error('Failed to send email', { 
        error: error.message,
        to: options.to,
      });
      throw error;
    }
  }

  /**
   * Send welcome email
   * @param {string} to - Recipient email
   * @param {string} name - Recipient name
   * @returns {Promise<Object>} Email send result
   */
  static async sendWelcomeEmail(to, name) {
    return this.sendEmail({
      to,
      subject: `Welcome to ${config.appName}`,
      text: `Hello ${name},\n\nWelcome to ${config.appName}!`,
      html: `
        <h1>Welcome to ${config.appName}!</h1>
        <p>Hello ${name},</p>
        <p>Thank you for your interest in ${config.appName}.</p>
      `,
    });
  }
}

export default EmailService;

