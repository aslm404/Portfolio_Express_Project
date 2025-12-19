import { getDatabase } from '../config/database.js';
import logger from '../config/logger.js';

/**
 * Contact model
 * Handles database operations for contact submissions
 */
class Contact {
  /**
   * Create a new contact submission
   * @param {Object} data - Contact data
   * @param {string} data.name - Contact name
   * @param {string} data.email - Contact email
   * @param {string} data.message - Contact message
   * @param {string} data.ipAddress - IP address (optional)
   * @param {string} data.userAgent - User agent (optional)
   * @returns {Object} Created contact record
   */
  static create(data) {
    try {
      const db = getDatabase();
      const { name, email, message, ipAddress, userAgent } = data;

      const stmt = db.prepare(`
        INSERT INTO contacts (name, email, message, ip_address, user_agent)
        VALUES (?, ?, ?, ?, ?)
      `);

      const result = stmt.run(name, email, message, ipAddress || null, userAgent || null);

      logger.info('Contact submission created', { id: result.lastInsertRowid, email });

      return {
        id: result.lastInsertRowid,
        name,
        email,
        message,
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      logger.error('Failed to create contact submission', { error: error.message });
      throw error;
    }
  }

  /**
   * Get all contact submissions (with pagination)
   * @param {Object} options - Query options
   * @param {number} options.limit - Number of records to return
   * @param {number} options.offset - Number of records to skip
   * @returns {Array} Array of contact records
   */
  static findAll(options = {}) {
    try {
      const db = getDatabase();
      const { limit = 50, offset = 0 } = options;

      const stmt = db.prepare(`
        SELECT id, name, email, message, created_at, ip_address, user_agent
        FROM contacts
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?
      `);

      const contacts = stmt.all(limit, offset);

      return contacts.map(contact => ({
        id: contact.id,
        name: contact.name,
        email: contact.email,
        message: contact.message,
        createdAt: contact.created_at,
        ipAddress: contact.ip_address,
        userAgent: contact.user_agent,
      }));
    } catch (error) {
      logger.error('Failed to fetch contacts', { error: error.message });
      throw error;
    }
  }

  /**
   * Get contact by ID
   * @param {number} id - Contact ID
   * @returns {Object|null} Contact record or null
   */
  static findById(id) {
    try {
      const db = getDatabase();
      const stmt = db.prepare(`
        SELECT id, name, email, message, created_at, ip_address, user_agent
        FROM contacts
        WHERE id = ?
      `);

      const contact = stmt.get(id);

      if (!contact) {
        return null;
      }

      return {
        id: contact.id,
        name: contact.name,
        email: contact.email,
        message: contact.message,
        createdAt: contact.created_at,
        ipAddress: contact.ip_address,
        userAgent: contact.user_agent,
      };
    } catch (error) {
      logger.error('Failed to fetch contact by ID', { error: error.message, id });
      throw error;
    }
  }

  /**
   * Get total count of contact submissions
   * @returns {number} Total count
   */
  static count() {
    try {
      const db = getDatabase();
      const stmt = db.prepare('SELECT COUNT(*) as count FROM contacts');
      const result = stmt.get();
      return result.count;
    } catch (error) {
      logger.error('Failed to count contacts', { error: error.message });
      throw error;
    }
  }
}

export default Contact;

