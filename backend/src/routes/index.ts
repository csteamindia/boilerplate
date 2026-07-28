import { Router } from 'express';
import authRoutes from './auth.routes.js';

const router = Router();

// Mount auth router under /auth
router.use('/auth', authRoutes);

export default router;
