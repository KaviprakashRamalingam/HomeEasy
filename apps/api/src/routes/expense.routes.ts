import { Router } from 'express';
import { createExpense, getExpenses, getBalances } from '../controllers/expense.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, createExpense);
router.get('/', authenticateToken, getExpenses);
router.get('/balances', authenticateToken, getBalances);

export default router;
