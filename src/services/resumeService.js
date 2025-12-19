import Resume from '../models/Resume.js';
import PDFService from './pdfService.js';
import logger from '../config/logger.js';

/**
 * Resume Service
 * Handles business logic for resume generation
 */
class ResumeService {
  /**
   * Generate resume PDF and log the generation
   * @param {Object} resumeData - Resume data
   * @param {string} resumeData.fullName - Full name
   * @param {string} resumeData.email - Email
   * @param {string} resumeData.ipAddress - IP address (optional)
   * @param {string} resumeData.userAgent - User agent (optional)
   * @returns {Promise<Object>} PDF buffer and metadata
   */
  static async generateResume(resumeData) {
    try {
      // Generate PDF
      const pdfBuffer = await PDFService.generatePDF(resumeData);

      // Log generation to database (async, don't wait)
      this.logGeneration(resumeData).catch(err => {
        logger.error('Failed to log resume generation', { error: err.message });
      });

      // Get safe filename
      const filename = PDFService.getSafeFilename(resumeData.fullName);

      return {
        buffer: pdfBuffer,
        filename: `${filename}.pdf`,
        contentType: 'application/pdf',
      };
    } catch (error) {
      logger.error('Resume generation failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Log resume generation to database
   * @param {Object} data - Resume generation data
   * @returns {Promise<Object>} Created record
   */
  static async logGeneration(data) {
    try {
      return Resume.create({
        fullName: data.fullName,
        email: data.email,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      });
    } catch (error) {
      logger.error('Failed to log resume generation', { error: error.message });
      throw error;
    }
  }

  /**
   * Get all resume generations
   * @param {Object} options - Query options
   * @returns {Array} Array of resume generation records
   */
  static getAllGenerations(options = {}) {
    return Resume.findAll(options);
  }

  /**
   * Get total count of resume generations
   * @returns {number} Total count
   */
  static getGenerationCount() {
    return Resume.count();
  }
}

export default ResumeService;

