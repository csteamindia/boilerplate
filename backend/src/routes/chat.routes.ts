import { Router } from 'express';
import { getChatHistory } from '../controllers/chat.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

// Chat routes require authentication
router.use(authenticateToken as any);

// Fetch chat history between current user and target user
router.get('/history/:userId', getChatHistory as any);

export default router;
