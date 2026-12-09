"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfitDashboard = exports.getStudentFees = exports.markFeePaid = exports.generateFees = void 0;
const Fee_1 = __importDefault(require("../models/Fee"));
const Batch_1 = __importDefault(require("../models/Batch"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const feeSplitService_1 = require("../services/feeSplitService");
const profitCalcService_1 = require("../services/profitCalcService");
const apiResponse_1 = require("../utils/apiResponse");
const authHelpers_1 = require("../utils/authHelpers");
// ─── POST /api/fees/generate ────────────────────────────────────────────────
const generateFees = async (req, res) => {
    try {
        const { studentId, batchId, paymentType, startDate, durationMonths } = req.body;
        if (!studentId || !batchId || !paymentType || !startDate) {
            (0, apiResponse_1.sendError)(res, 'studentId, batchId, paymentType, startDate are required', 400);
            return;
        }
        (0, authHelpers_1.assertValidObjectId)(studentId, 'student ID');
        const { batch } = await (0, authHelpers_1.assertBatchOrgOwner)(req.user.userId, batchId);
        const enrollment = await Enrollment_1.default.findOne({
            userId: studentId,
            batchId,
            role: 'STUDENT',
            status: 'ACTIVE',
        });
        if (!enrollment) {
            (0, apiResponse_1.sendError)(res, 'Student is not actively enrolled in this batch', 404);
            return;
        }
        // Check for existing fees (prevent duplicate generation)
        const existingCount = await Fee_1.default.countDocuments({ studentId, batchId });
        if (existingCount > 0) {
            (0, apiResponse_1.sendError)(res, 'Fees already generated for this student in this batch', 409);
            return;
        }
        const dues = (0, feeSplitService_1.splitFee)(batch.totalCourseFee, paymentType, new Date(startDate), durationMonths || 12);
        const feeDocuments = dues.map((due) => ({
            studentId,
            batchId,
            amount: due.amount,
            dueDate: due.dueDate,
            installmentNumber: due.installmentNumber,
            status: 'PENDING',
        }));
        const created = await Fee_1.default.insertMany(feeDocuments);
        (0, apiResponse_1.sendSuccess)(res, created, `${created.length} fee dues generated`, 201);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.generateFees = generateFees;
// ─── PUT /api/fees/pay/:dueId ───────────────────────────────────────────────
const markFeePaid = async (req, res) => {
    try {
        const dueId = req.params.dueId;
        const { paymentMode } = req.body;
        (0, authHelpers_1.assertValidObjectId)(dueId, 'fee due ID');
        if (!paymentMode) {
            (0, apiResponse_1.sendError)(res, 'paymentMode is required (CASH | UPI | BANK_TRANSFER)', 400);
            return;
        }
        const existingFee = await Fee_1.default.findById(dueId);
        if (!existingFee) {
            (0, apiResponse_1.sendError)(res, 'Fee due not found', 404);
            return;
        }
        await (0, authHelpers_1.assertBatchOrgOwner)(req.user.userId, existingFee.batchId.toString());
        existingFee.status = 'PAID';
        existingFee.paymentMode = paymentMode;
        existingFee.paidOn = new Date();
        await existingFee.save();
        (0, apiResponse_1.sendSuccess)(res, existingFee, 'Fee marked as paid');
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.markFeePaid = markFeePaid;
// ─── GET /api/fees/student/:studentId ───────────────────────────────────────
const getStudentFees = async (req, res) => {
    try {
        const studentId = req.params.studentId;
        const orgId = req.query.orgId;
        const batchId = req.query.batchId;
        (0, authHelpers_1.assertValidObjectId)(studentId, 'student ID');
        const requesterId = req.user.userId;
        const filter = { studentId };
        if (requesterId === studentId) {
            // Student viewing their own fees
            if (batchId) {
                (0, authHelpers_1.assertValidObjectId)(batchId, 'batch ID');
                filter.batchId = batchId;
            }
            else if (orgId) {
                const orgBatchIds = await (0, authHelpers_1.getOrgBatchIds)(orgId);
                filter.batchId = { $in: orgBatchIds };
            }
        }
        else {
            // Org owner viewing a student's fees — scope strictly to batches owned by requester
            let allowedBatchIds = [];
            if (orgId) {
                await (0, authHelpers_1.assertOrgOwner)(requesterId, orgId);
                allowedBatchIds = await (0, authHelpers_1.getOrgBatchIds)(orgId);
            }
            else {
                const ownedOrgIds = await (0, authHelpers_1.getOwnedOrgIds)(requesterId);
                if (ownedOrgIds.length === 0) {
                    (0, apiResponse_1.sendError)(res, 'Access denied', 403);
                    return;
                }
                allowedBatchIds = await Batch_1.default.distinct('_id', { organizationId: { $in: ownedOrgIds } });
            }
            if (batchId) {
                (0, authHelpers_1.assertValidObjectId)(batchId, 'batch ID');
                const ownsBatch = allowedBatchIds.some((id) => id.toString() === batchId);
                if (!ownsBatch) {
                    (0, apiResponse_1.sendError)(res, 'Access denied to this batch', 403);
                    return;
                }
                allowedBatchIds = allowedBatchIds.filter((id) => id.toString() === batchId);
            }
            const hasLink = (await Enrollment_1.default.exists({ userId: studentId, batchId: { $in: allowedBatchIds } })) ||
                (await Fee_1.default.exists({ studentId, batchId: { $in: allowedBatchIds } }));
            if (!hasLink) {
                (0, apiResponse_1.sendError)(res, 'Access denied. Student is not in your organization.', 403);
                return;
            }
            filter.batchId = { $in: allowedBatchIds };
        }
        const fees = await Fee_1.default.find(filter)
            .populate({
            path: 'batchId',
            select: 'name standard subject organizationId',
            populate: { path: 'organizationId', select: 'name' },
        })
            .sort({ dueDate: 1 });
        (0, apiResponse_1.sendSuccess)(res, fees);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getStudentFees = getStudentFees;
// ─── GET /api/fees/profit ───────────────────────────────────────────────────
const getProfitDashboard = async (req, res) => {
    try {
        const year = parseInt(req.query.year) || new Date().getFullYear();
        const month = parseInt(req.query.month) || new Date().getMonth() + 1;
        const orgId = req.query.orgId;
        if (orgId) {
            await (0, authHelpers_1.assertOrgOwner)(req.user.userId, orgId);
            const report = await (0, profitCalcService_1.calculateMonthlyProfit)(year, month, orgId);
            (0, apiResponse_1.sendSuccess)(res, report);
            return;
        }
        const ownedOrgIds = await (0, authHelpers_1.getOwnedOrgIds)(req.user.userId);
        if (ownedOrgIds.length === 0) {
            (0, apiResponse_1.sendError)(res, 'Access denied. You do not own any organization.', 403);
            return;
        }
        const batchIds = await Batch_1.default.distinct('_id', { organizationId: { $in: ownedOrgIds } });
        const report = await (0, profitCalcService_1.calculateMonthlyProfit)(year, month, undefined, batchIds);
        (0, apiResponse_1.sendSuccess)(res, report);
    }
    catch (err) {
        (0, authHelpers_1.handleControllerError)(res, err);
    }
};
exports.getProfitDashboard = getProfitDashboard;
//# sourceMappingURL=feeController.js.map