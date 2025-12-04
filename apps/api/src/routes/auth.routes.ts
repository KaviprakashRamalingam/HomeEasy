import { Router } from 'express';
import { register, login } from '../controllers/auth.controller';

const router = Router();

router.post('/register', register);
router.post('/login', login);
import passport from 'passport';

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback',
    passport.authenticate('google', { failureRedirect: '/login', session: false }),
    (req, res) => {
        // Successful authentication, redirect home.
        // We need to call our controller to handle the JWT generation and redirect
        // But passport middleware calls next(), so we can just chain it.
        // Actually, let's just call the controller function directly here or chain it.
        // The controller expects req.user to be populated.
        // Let's import googleCallback and use it.
        const { googleCallback } = require('../controllers/auth.controller');
        googleCallback(req, res);
    }
);

export default router;
