import nodemailer from 'nodemailer';
import config from './index.js';
import logger from './logger.js';

let transporter = null;

/**
 * Initialize email transporter
 * @returns {Object} Nodemailer transporter instance
 */
export function initEmailTransporter() {
  try {
    transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });

    logger.info('Email transporter initialized', {
      host: config.email.host,
      port: config.email.port,
    });

    return transporter;
  } catch (error) {
    logger.error('Email transporter initialization failed', { error: error.message });
    throw error;
  }
}

/**
 * Get email transporter instance
 * @returns {Object} Nodemailer transporter instance
 */
export function getEmailTransporter() {
  if (!transporter) {
    throw new Error('Email transporter not initialized. Call initEmailTransporter() first.');
  }
  return transporter;
}

/**
 * Verify email configuration
 * @returns {Promise<boolean>} True if configuration is valid
 */
export async function verifyEmailConfig() {
  try {
    if (!transporter) {
      initEmailTransporter();
    }
    await transporter.verify();
    logger.info('Email configuration verified');
    return true;
  } catch (error) {
    logger.warn('Email configuration verification failed', { error: error.message });
    return false;
  }
}

export default { initEmailTransporter, getEmailTransporter, verifyEmailConfig };

