import { Router } from 'express';
import {
  registerUser,
  updateUser,
  deleteUser,
  getAllUsers,
  getUserById,
} from '../controllers/userController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/roleGuard';

const router = Router();

// All routes require authentication
router.use(authenticate);

// POST /api/users/register - Owner only
router.post('/register', requireRole('OWNER'), registerUser);

// GET /api/users - Owner only (with optional ?role=TEACHER|STUDENT)
router.get('/', requireRole('OWNER'), getAllUsers);

// GET /api/users/:id
router.get('/:id', requireRole('OWNER'), getUserById);

// PUT /api/users/:id - Owner only
router.put('/:id', requireRole('OWNER'), updateUser);

// DELETE /api/users/:id - Owner only
router.delete('/:id', requireRole('OWNER'), deleteUser);

export default router;
