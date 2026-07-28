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
    const { User } = await import('../models/user.model.js');
    const { Role } = await import('../models/role.model.js');
    const { Permission } = await import('../models/permission.model.js');
    await import('../models/product.model.js');
    const { Message } = await import('../models/message.model.js');

    // Setup associations
    User.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });
    Role.hasMany(User, { foreignKey: 'roleId' });

    Role.belongsToMany(Permission, { through: 'role_permissions', foreignKey: 'roleId', as: 'permissions' });
    Permission.belongsToMany(Role, { through: 'role_permissions', foreignKey: 'permissionId' });

    Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
    Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

    // Synchronize all models with the database.
    await sequelize.sync({ alter: false });
    console.log('[Database] Database tables synchronized successfully.');

    // Run seeder
    const { seedDatabase } = await import('./seed.js');
    await seedDatabase();
  } catch (error) {
    console.error('[Database] Database initialization/sync failed:', error);
    throw error;
  }
}
