import { Router } from 'express';
import { createHousehold, getUserHouseholds, joinHousehold, addMember, updateMemberRole, getHouseholdMembers } from '../controllers/household.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.post('/', createHousehold);
router.get('/', getUserHouseholds);
router.post('/join', joinHousehold);

// Member management
router.get('/:id/members', getHouseholdMembers);
router.post('/:id/members', addMember);
router.patch('/:id/members/:userId', updateMemberRole);

export default router;
