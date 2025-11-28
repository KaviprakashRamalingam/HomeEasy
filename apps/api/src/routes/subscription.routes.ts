import { Router } from 'express';
import { createSubscription, getSubscriptions, scanEmails } from '../controllers/subscription.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, createSubscription);
router.get('/', authenticateToken, getSubscriptions);
router.post('/scan', authenticateToken, scanEmails);

export default router;
