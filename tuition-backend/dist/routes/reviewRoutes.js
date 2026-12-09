"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const reviewController_1 = require("../controllers/reviewController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authenticate);
// POST /api/reviews/submit - Enrolled Student (verified in controller)
router.post('/submit', reviewController_1.submitReview);
// GET /api/reviews/teacher/:teacherId - Org Owner or Teacher (self)
router.get('/teacher/:teacherId', reviewController_1.getTeacherReviews);
exports.default = router;
//# sourceMappingURL=reviewRoutes.js.map