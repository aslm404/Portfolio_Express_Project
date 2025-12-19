import ResumeService from '../services/resumeService.js';
import logger from '../config/logger.js';

/**
 * Resume Controller
 * Handles resume generation operations
 */
class ResumeController {
  /**
   * Handle resume form submission and generate PDF
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next function
   */
  static async submitResume(req, res, next) {
    try {
      const {
        fullName,
        title,
        location,
        phone,
        email,
        summary,
        skills,
        projects,
        education,
        certifications,
        languages,
        expertise,
        linkedin,
        github,
      } = req.body;

      // Process skills, projects, education, certifications (split by newlines)
      const processList = (str) => {
        if (!str) return [];
        return str.split('\n').map(item => item.trim()).filter(Boolean);
      };

      const resumeData = {
        fullName,
        title,
        location,
        phone,
        email,
        summary,
        skills: processList(skills),
        projects: processList(projects),
        education: processList(education),
        certifications: processList(certifications),
        languages,
        expertise,
        linkedin,
        github,
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get('user-agent'),
      };

      // Generate PDF
      const result = await ResumeService.generateResume(resumeData);

      logger.info('Resume PDF generated successfully', { 
        fullName,
        filename: result.filename,
      });

      // Set response headers
      res.set({
        'Content-Type': result.contentType,
        'Content-Disposition': `attachment; filename="${result.filename}"; filename*=UTF-8''${encodeURIComponent(result.filename)}`,
        'Content-Length': result.buffer.length,
      });

      // Send PDF buffer
      res.send(result.buffer);
    } catch (error) {
      logger.error('Resume generation error', { error: error.message });
      next(error);
    }
  }
}

export default ResumeController;

