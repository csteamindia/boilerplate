import { Role } from '../models/role.model.js';
import { Permission } from '../models/permission.model.js';
import { User } from '../models/user.model.js';
import { Product } from '../models/product.model.js';
import { hashPassword } from '../utils/hash.js';

export async function seedDatabase() {
  try {
    console.log('[Seed] Seeding database...');

    // 1. Seed Permissions
    const permissionsData = [
      { name: 'manage_users', description: 'Can create users and assign roles' },
      { name: 'manage_products', description: 'Can create, update and delete products' },
      { name: 'view_products', description: 'Can view products' },
    ];

    const permissions: { [key: string]: any } = {};
    for (const p of permissionsData) {
      const [perm] = await Permission.findOrCreate({
        where: { name: p.name },
        defaults: p,
      });
      permissions[p.name] = perm;
    }

    // 2. Seed Roles
    const rolesData = [
      { name: 'Admin', description: 'Administrator with full permissions' },
      { name: 'Manager', description: 'Manager with product management permissions' },
      { name: 'User', description: 'Standard user' },
    ];

    const roles: { [key: string]: any } = {};
    for (const r of rolesData) {
      const [role] = await Role.findOrCreate({
        where: { name: r.name },
        defaults: r,
      });
      roles[r.name] = role;
    }

    // 3. Associate Permissions with Roles
    // Admin gets all
    const adminRole = roles['Admin'];
    await adminRole.setPermissions([
      permissions['manage_users'],
      permissions['manage_products'],
      permissions['view_products'],
    ]);

    // Manager gets manage_products and view_products
    const managerRole = roles['Manager'];
    await managerRole.setPermissions([
      permissions['manage_products'],
      permissions['view_products'],
    ]);

    // User gets view_products
    const userRole = roles['User'];
    await userRole.setPermissions([
      permissions['view_products'],
    ]);

    // 4. Create default users if they don't exist
    // Admin user
    const adminEmail = 'admin@example.com';
    const existingAdmin = await User.findOne({ where: { email: adminEmail } });
    if (!existingAdmin) {
      const hashedPassword = await hashPassword('password123');
      await User.create({
        name: 'System Admin',
        email: adminEmail,
        password: hashedPassword,
        roleId: adminRole.id,
      });
      console.log(`[Seed] Created default Admin: ${adminEmail} / password123`);
    } else {
      if (!existingAdmin.roleId) {
        await existingAdmin.update({ roleId: adminRole.id });
      }
    }

    // Manager user
    const managerEmail = 'manager@example.com';
    const existingManager = await User.findOne({ where: { email: managerEmail } });
    if (!existingManager) {
      const hashedPassword = await hashPassword('password123');
      await User.create({
        name: 'Product Manager',
        email: managerEmail,
        password: hashedPassword,
        roleId: managerRole.id,
      });
      console.log(`[Seed] Created default Manager: ${managerEmail} / password123`);
    } else {
      if (!existingManager.roleId) {
        await existingManager.update({ roleId: managerRole.id });
      }
    }

    // Regular user
    const userEmail = 'user@example.com';
    const existingUser = await User.findOne({ where: { email: userEmail } });
    if (!existingUser) {
      const hashedPassword = await hashPassword('password123');
      await User.create({
        name: 'Standard User',
        email: userEmail,
        password: hashedPassword,
        roleId: userRole.id,
      });
      console.log(`[Seed] Created default User: ${userEmail} / password123`);
    } else {
      if (!existingUser.roleId) {
        await existingUser.update({ roleId: userRole.id });
      }
    }

    // Seed some products if none exist
    const productCount = await Product.count();
    if (productCount === 0) {
      await Product.bulkCreate([
        { name: 'Quantum Laptop', description: 'Next-gen computing power with holographic display.', price: 2499.99, stock: 15 },
        { name: 'Cyber Phone X', description: 'Neural link integration and solar-powered battery.', price: 1099.50, stock: 45 },
        { name: 'Holographic Monitor', description: '360 degree projection display for professional creators.', price: 799.00, stock: 8 },
      ]);
      console.log('[Seed] Seeded default products.');
    }

    console.log('[Seed] Database seeded successfully.');
  } catch (error) {
    console.error('[Seed] Database seeding failed:', error);
  }
}
