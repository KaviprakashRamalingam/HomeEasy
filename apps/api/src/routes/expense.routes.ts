import { Router } from 'express';
import { createExpense, getExpenses, getBalances, getGlobalBalances, addComment, deleteExpense, updateExpense } from '../controllers/expense.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.post('/', createExpense);
router.get('/', getExpenses);
router.get('/balances/global', getGlobalBalances);
router.get('/balances/:householdId', getBalances);
router.post('/:expenseId/comments', addComment);
router.delete('/:id', deleteExpense);
router.put('/:id', updateExpense);

export default router;
