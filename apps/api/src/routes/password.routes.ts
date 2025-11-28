import { Router } from 'express';
import { createPassword, getPasswords, getPasswordDecrypted } from '../controllers/password.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, createPassword);
router.get('/', authenticateToken, getPasswords);
router.get('/:id/reveal', authenticateToken, getPasswordDecrypted);

export default router;
