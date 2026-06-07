import { Router } from 'express';
import { googleLogin, login, logout, me, signUp } from '../controllers/auth.controller';

const router = Router();

router.post('/signup', signUp);
router.post('/login', login);
router.post('/google', googleLogin);
router.get('/me', me);
router.post('/logout', logout);

export default router;
