import { getDatabase } from '../config/database.js';
import logger from '../config/logger.js';

/**
 * Resume model
 * Handles database operations for resume generation history
 */
class Resume {
  /**
   * Create a new resume generation record
   * @param {Object} data - Resume generation data
   * @param {string} data.fullName - Full name
   * @param {string} data.email - Email address
   * @param {string} data.ipAddress - IP address (optional)
   * @param {string} data.userAgent - User agent (optional)
   * @returns {Object} Created resume generation record
   */
  static create(data) {
    try {
      const db = getDatabase();
      const { fullName, email, ipAddress, userAgent } = data;

      const stmt = db.prepare(`
        INSERT INTO resume_generations (full_name, email, ip_address, user_agent)
        VALUES (?, ?, ?, ?)
      `);

      const result = stmt.run(fullName, email, ipAddress || null, userAgent || null);

      logger.info('Resume generation recorded', { id: result.lastInsertRowid, email });

      return {
        id: result.lastInsertRowid,
        fullName,
        email,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      logger.error('Failed to create resume generation record', { error: error.message });
      throw error;
    }
  }

  /**
   * Get all resume generations (with pagination)
   * @param {Object} options - Query options
   * @param {number} options.limit - Number of records to return
   * @param {number} options.offset - Number of records to skip
   * @returns {Array} Array of resume generation records
   */
  static findAll(options = {}) {
    try {
      const db = getDatabase();
      const { limit = 50, offset = 0 } = options;

      const stmt = db.prepare(`
        SELECT id, full_name, email, generated_at, ip_address, user_agent
        FROM resume_generations
        ORDER BY generated_at DESC
        LIMIT ? OFFSET ?
      `);

      const resumes = stmt.all(limit, offset);

      return resumes.map(resume => ({
        id: resume.id,
        fullName: resume.full_name,
        email: resume.email,
        generatedAt: resume.generated_at,
        ipAddress: resume.ip_address,
        userAgent: resume.user_agent,
      }));
    } catch (error) {
      logger.error('Failed to fetch resume generations', { error: error.message });
      throw error;
    }
  }

  /**
   * Get total count of resume generations
   * @returns {number} Total count
   */
  static count() {
    try {
      const db = getDatabase();
      const stmt = db.prepare('SELECT COUNT(*) as count FROM resume_generations');
      const result = stmt.get();
      return result.count;
    } catch (error) {
      logger.error('Failed to count resume generations', { error: error.message });
      throw error;
    }
  }
}

export default Resume;

