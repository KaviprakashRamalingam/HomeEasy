import { Router } from 'express';
import { createEvent, getEvents, sendInvites } from '../controllers/event.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, createEvent);
router.get('/', authenticateToken, getEvents);
router.post('/invites', authenticateToken, sendInvites);

export default router;
