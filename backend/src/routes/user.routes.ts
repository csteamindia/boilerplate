import { Router } from 'express';
import {
  getAllUsers,
  getAllRoles,
  createUserWithRole,
  getChatContacts,
} from '../controllers/user.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/permission.middleware.js';

const router = Router();

// All routes require authentication
router.use(authenticateToken as any);

// Chat contact retrieval (available to all logged in users)
router.get('/contacts', getChatContacts as any);

// Role and User Management (restricted to manage_users permission)
router.get('/', requirePermission('manage_users') as any, getAllUsers);
router.post('/', requirePermission('manage_users') as any, createUserWithRole);
router.get('/roles', requirePermission('manage_users') as any, getAllRoles);

export default router;
