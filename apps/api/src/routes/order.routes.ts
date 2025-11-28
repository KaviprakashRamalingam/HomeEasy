import { Router } from 'express';
import { createOrder, getOrders, updateOrder } from '../controllers/order.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, createOrder);
router.get('/', authenticateToken, getOrders);
router.patch('/:id', authenticateToken, updateOrder);

export default router;
