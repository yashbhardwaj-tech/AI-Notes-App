import { Router } from 'express';
import { demo, login, me, signup } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { loginLimiter, signupLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

router.post('/signup', signupLimiter, signup);
router.post('/login', loginLimiter, login);
router.post('/demo', signupLimiter, demo);
router.get('/me', requireAuth, me); // requireAuth runs first and checks the token

export default router;
