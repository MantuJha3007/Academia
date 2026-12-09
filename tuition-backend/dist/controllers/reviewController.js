"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTeacherReviews = exports.submitReview = void 0;
const Review_1 = __importDefault(require("../models/Review"));
const Batch_1 = __importDefault(require("../models/Batch"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const apiResponse_1 = require("../utils/apiResponse");
const dateUtils_1 = require("../utils/dateUtils");
const authHelpers_1 = require("../utils/authHelpers");
// ─── POST /api/reviews/submit ───────────────────────────────────────────────
const submitReview = async (req, res) => {
    try {
        const { teacherId, rating, comment, period, batchId } = req.body;
        const studentId = req.user.userId;
        if (!teacherId || rating === undefined) {
            (0, apiResponse_1.sendError)(res, 'teacherId and rating are required', 400);
            return;
        }
        (0, authHelpers_1.assertValidObjectId)(teacherId, 'teacher ID');
        if (studentId === teacherId) {
            (0, apiResponse_1.sendError)(res, 'You cannot review yourself', 400);
            return;
        }
        if (rating < 1 || rating > 5) {
            (0, apiResponse_1.sendError)(res, 'Rating must be between 1 and 5', 400);
            return;
        }
        // Verify student and teacher share at least one active batch
        const studentFilter = {
            userId: studentId,
            role: 'STUDENT',
            status: 'ACTIVE',
        };
        if (batchId) {
            (0, authHelpers_1.assertValidObjectId)(batchId, 'batch ID');
            studentFilter.batchId = batchId;
        }
        const studentEnrollments = await Enrollment_1.default.find(studentFilter).select('batchId');
        const studentBatchIds = studentEnrollments.map((e) => e.batchId);
        const sharedBatch = await Enrollment_1.default.exists({
            userId: teacherId,
            batchId: { $in: studentBatchIds },
            role: 'TEACHER',
            status: 'ACTIVE',
        });
        if (!sharedBatch) {
            (0, apiResponse_1.sendError)(res, 'You can only review teachers from batches you are enrolled in', 403);
            return;
        }
        const reviewPeriod = period || (0, dateUtils_1.getWeekLabel)();
        // Upsert: one review per student-teacher-period
        const review = await Review_1.default.findOneAndUpdate({ studentId, teacherId, period: reviewPeriod }, { rating, comment }, { upsert: true, new: true, runValidators: true });
        (0, apiResponse_1.sendSuccess)(res, review, 'Review submitted', 201);
    }
    catch (err) {
        if (err.code === 11000) {
            (0, apiResponse_1.sendError)(res, 'You already submitted a review for this period', 409);
            return;
        }
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.submitReview = submitReview;
// ─── GET /api/reviews/teacher/:teacherId ────────────────────────────────────
const getTeacherReviews = async (req, res) => {
    try {
        const teacherId = req.params.teacherId;
        const orgId = req.query.orgId;
        (0, authHelpers_1.assertValidObjectId)(teacherId, 'teacher ID');
        const requesterId = req.user.userId;
        if (requesterId !== teacherId) {
            let batchIds;
            if (orgId) {
                await (0, authHelpers_1.assertOrgOwner)(requesterId, orgId);
                batchIds = await (0, authHelpers_1.getOrgBatchIds)(orgId);
            }
            else {
                const ownedOrgIds = await (0, authHelpers_1.getOwnedOrgIds)(requesterId);
                if (ownedOrgIds.length === 0) {
                    (0, apiResponse_1.sendError)(res, 'Access denied', 403);
                    return;
                }
                batchIds = await Batch_1.default.distinct('_id', { organizationId: { $in: ownedOrgIds } });
            }
            const isTeacherInOrg = await Enrollment_1.default.exists({
                userId: teacherId,
                batchId: { $in: batchIds },
                role: 'TEACHER',
                status: 'ACTIVE',
            });
            if (!isTeacherInOrg) {
                (0, apiResponse_1.sendError)(res, 'Access denied. Teacher is not enrolled in your organization.', 403);
                return;
            }
        }
        const reviews = await Review_1.default.find({ teacherId })
            .populate('studentId', 'name avatar')
            .sort({ createdAt: -1 });
        const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
        const avgRating = reviews.length > 0 ? +(totalRating / reviews.length).toFixed(2) : 0;
        (0, apiResponse_1.sendSuccess)(res, { teacherId, avgRating, totalReviews: reviews.length, reviews });
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getTeacherReviews = getTeacherReviews;
//# sourceMappingURL=reviewController.js.map