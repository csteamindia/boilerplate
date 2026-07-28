import { Sequelize } from 'sequelize';
import path from 'path';

const dbFile = process.env.DATABASE_FILE || 'database.sqlite';
const dbPath = path.resolve(process.cwd(), dbFile);

// Create the Sequelize connection singleton
export const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: process.env.NODE_ENV === 'development' ? (msg) => console.log(`[Sequelize] ${msg}`) : false,
});

/**
 * Initializes the database connection and syncs schema definitions.
 */
export async function initDB(): Promise<void> {
  try {
    await sequelize.authenticate();
    console.log(`[Database] Sequelize successfully connected to SQLite at: ${dbPath}`);
    // Import models dynamically to register them before syncing
    await import('../models/user.model.js');

    // Synchronize all models with the database.
    await sequelize.sync({ alter: false });
    console.log('[Database] Database tables synchronized successfully.');
  } catch (error) {
    console.error('[Database] Database initialization/sync failed:', error);
    throw error;
  }
}
