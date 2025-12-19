import puppeteer from 'puppeteer';
import ejs from 'ejs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import logger from '../config/logger.js';
import { sanitizeInput, sanitizeFilename } from '../utils/sanitize.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * PDF Service
 * Handles PDF generation using Puppeteer
 */
class PDFService {
  /**
   * Generate PDF from resume data
   * @param {Object} resumeData - Resume data
   * @returns {Promise<Buffer>} PDF buffer
   */
  static async generatePDF(resumeData) {
    let browser = null;
    
    try {
      // Sanitize all user inputs
      const sanitizedData = {
        fullName: sanitizeInput(resumeData.fullName),
        title: sanitizeInput(resumeData.title || ''),
        location: sanitizeInput(resumeData.location || ''),
        phone: sanitizeInput(resumeData.phone || ''),
        email: sanitizeInput(resumeData.email),
        summary: sanitizeInput(resumeData.summary),
        skills: (resumeData.skills || []).map(skill => sanitizeInput(skill)),
        projects: (resumeData.projects || []).map(project => sanitizeInput(project)),
        education: (resumeData.education || []).map(edu => sanitizeInput(edu)),
        certifications: (resumeData.certifications || []).map(cert => sanitizeInput(cert)),
        languages: sanitizeInput(resumeData.languages || ''),
        expertise: sanitizeInput(resumeData.expertise || ''),
        linkedin: resumeData.linkedin || '',
        github: resumeData.github || '',
      };

      // Render EJS template
      const templatePath = join(__dirname, '../../views/resume-template.ejs');
      const html = await ejs.renderFile(templatePath, sanitizedData);

      // Launch Puppeteer in headless mode with security flags
      browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--disable-gpu',
        ],
      });

      const page = await browser.newPage();
      
      // Set content with network idle wait
      await page.setContent(html, { 
        waitUntil: 'networkidle0',
        timeout: 30000,
      });

      // Generate PDF
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm',
        },
      });

      logger.info('PDF generated successfully', { 
        fullName: sanitizedData.fullName,
        size: pdfBuffer.length,
      });

      return pdfBuffer;
    } catch (error) {
      logger.error('PDF generation failed', { error: error.message });
      throw error;
    } finally {
      // Always close browser
      if (browser) {
        await browser.close();
      }
    }
  }

  /**
   * Get safe filename for PDF download
   * @param {string} fullName - Full name
   * @returns {string} Sanitized filename
   */
  static getSafeFilename(fullName) {
    return sanitizeFilename(fullName) || 'resume';
  }
}

export default PDFService;

