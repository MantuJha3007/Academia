"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userController_1 = require("../controllers/userController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authenticate);
// GET /api/users?orgId=...&role=TEACHER|STUDENT - Scoped to requester's org(s)
router.get('/', userController_1.getAllUsers);
// GET /api/users/:id - Self or Org Owner
router.get('/:id', userController_1.getUserById);
// PUT /api/users/:id - Self or Org Owner
router.put('/:id', userController_1.updateUser);
// DELETE /api/users/:id - Self (deactivate) or Org Owner (remove from org batches)
router.delete('/:id', userController_1.deleteUser);
exports.default = router;
//# sourceMappingURL=userRoutes.js.map