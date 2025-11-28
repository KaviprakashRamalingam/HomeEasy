import { Router } from 'express';
import { createBill, getBills, updateBill } from '../controllers/bill.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, createBill);
router.get('/', authenticateToken, getBills);
router.patch('/:id', authenticateToken, updateBill);

export default router;
