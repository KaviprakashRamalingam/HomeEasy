import { Router } from 'express';
import { createAlert, getAlerts } from '../controllers/alert.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, createAlert);
router.get('/', authenticateToken, getAlerts);

export default router;
