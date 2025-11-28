import { Router } from 'express';
import { createHousehold, getHousehold, addMember } from '../controllers/household.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, createHousehold);
router.get('/', authenticateToken, getHousehold);
router.post('/members', authenticateToken, addMember);

export default router;
