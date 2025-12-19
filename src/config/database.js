import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, mkdirSync } from 'fs';
import config from './index.js';
import logger from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let db = null;

/**
 * Initialize database connection
 * @returns {Database} SQLite database instance
 */
export function initDatabase() {
  try {
    // Create database directory if it doesn't exist
    const dbPath = config.database.path;
    const dbDir = dbPath.substring(0, dbPath.lastIndexOf('/'));
    
    if (dbDir && dbDir !== '.') {
      mkdirSync(dbDir, { recursive: true });
    }

    db = new Database(dbPath);
    
    // Enable foreign keys
    db.pragma('foreign_keys = ON');
    
    // Run migrations
    runMigrations();
    
    logger.info('Database initialized successfully', { path: dbPath });
    return db;
  } catch (error) {
    logger.error('Database initialization failed', { error: error.message });
    throw error;
  }
}

/**
 * Run database migrations
 */
function runMigrations() {
  try {
    const schemaPath = join(__dirname, '../../database/schema.sql');
    const schema = readFileSync(schemaPath, 'utf8');
    
    db.exec(schema);
    logger.info('Database migrations completed');
  } catch (error) {
    // Schema file might not exist yet, that's okay
    if (error.code !== 'ENOENT') {
      logger.error('Migration failed', { error: error.message });
      throw error;
    }
  }
}

/**
 * Get database instance
 * @returns {Database} SQLite database instance
 */
export function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

/**
 * Close database connection
 */
export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
    logger.info('Database connection closed');
  }
}

export default { initDatabase, getDatabase, closeDatabase };

