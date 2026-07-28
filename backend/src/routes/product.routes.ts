import { Router } from 'express';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/permission.middleware.js';

const router = Router();

// All routes here require authentication
router.use(authenticateToken as any);

// View products
router.get('/', requirePermission('view_products') as any, getAllProducts);
router.get('/:id', requirePermission('view_products') as any, getProductById);

// Manage products (create, update, delete)
router.post('/', requirePermission('manage_products') as any, createProduct);
router.put('/:id', requirePermission('manage_products') as any, updateProduct);
router.delete('/:id', requirePermission('manage_products') as any, deleteProduct);

export default router;
