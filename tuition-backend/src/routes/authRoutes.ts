import { Router } from 'express';
import { login, register } from '../controllers/authController';

const router = Router();

// POST /api/auth/login  — public
router.post('/login', login);

// POST /api/auth/register  — public self-registration (OWNER | TEACHER | STUDENT)
router.post('/register', register);

export default router;
