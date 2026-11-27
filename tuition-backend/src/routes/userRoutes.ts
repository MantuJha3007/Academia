import { Router } from 'express';
import {
  updateUser,
  deleteUser,
  getAllUsers,
  getUserById,
} from '../controllers/userController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// GET /api/users?orgId=...&role=TEACHER|STUDENT - Scoped to requester's org(s)
router.get('/', getAllUsers);

// GET /api/users/:id - Self or Org Owner
router.get('/:id', getUserById);

// PUT /api/users/:id - Self or Org Owner
router.put('/:id', updateUser);

// DELETE /api/users/:id - Self (deactivate) or Org Owner (remove from org batches)
router.delete('/:id', deleteUser);

export default router;
