"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Seed script: populates a sample multi-tenant hierarchy for testing
 * Run: npm run seed
 */
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const mongoose_1 = __importDefault(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const env_1 = require("./config/env");
const User_1 = __importDefault(require("./models/User"));
const Organization_1 = __importDefault(require("./models/Organization"));
const Batch_1 = __importDefault(require("./models/Batch"));
const Enrollment_1 = __importDefault(require("./models/Enrollment"));
const EnrollmentRequest_1 = __importDefault(require("./models/EnrollmentRequest"));
const Fee_1 = __importDefault(require("./models/Fee"));
const Session_1 = __importDefault(require("./models/Session"));
const Otp_1 = __importDefault(require("./models/Otp"));
const LectureLog_1 = __importDefault(require("./models/LectureLog"));
const Attendance_1 = __importDefault(require("./models/Attendance"));
const Leave_1 = __importDefault(require("./models/Leave"));
const Review_1 = __importDefault(require("./models/Review"));
const feeSplitService_1 = require("./services/feeSplitService");
const inviteCode_1 = require("./utils/inviteCode");
const seed = async () => {
    await mongoose_1.default.connect(env_1.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');
    // Clear existing data
    await Promise.all([
        User_1.default.deleteMany({}),
        Organization_1.default.deleteMany({}),
        Batch_1.default.deleteMany({}),
        Enrollment_1.default.deleteMany({}),
        EnrollmentRequest_1.default.deleteMany({}),
        Fee_1.default.deleteMany({}),
        Session_1.default.deleteMany({}),
        Otp_1.default.deleteMany({}),
        LectureLog_1.default.deleteMany({}),
        Attendance_1.default.deleteMany({}),
        Leave_1.default.deleteMany({}),
        Review_1.default.deleteMany({}),
    ]);
    console.log('🗑  Cleared existing data');
    const hash = (pw) => bcryptjs_1.default.hash(pw, 12);
    // ─── Create Users (no fixed role on User!) ────────────────
    const owner = await User_1.default.create({
        name: 'Mantu Jha',
        email: 'owner@academia.com',
        passwordHash: await hash('owner123'),
        designation: 'Principal',
        verified: true,
        authProvider: 'local',
    });
    console.log('👑 Owner user created:', owner.email);
    const teacher1 = await User_1.default.create({
        name: 'Priya Sharma',
        email: 'priya@academia.com',
        passwordHash: await hash('teacher123'),
        designation: 'Mathematics Teacher',
        hourlyRate: 500,
        verified: true,
        authProvider: 'local',
    });
    const teacher2 = await User_1.default.create({
        name: 'Rahul Verma',
        email: 'rahul@academia.com',
        passwordHash: await hash('teacher123'),
        designation: 'Physics Teacher',
        hourlyRate: 450,
        verified: true,
        authProvider: 'local',
    });
    console.log('👩‍🏫 Teacher users created');
    const student1 = await User_1.default.create({
        name: 'Aarav Singh',
        email: 'aarav@academia.com',
        passwordHash: await hash('student123'),
        studentDetails: {
            feePaymentType: 'MONTHLY',
            parentContact: '+91-9876543210',
        },
        verified: true,
        authProvider: 'local',
    });
    const student2 = await User_1.default.create({
        name: 'Sneha Patel',
        email: 'sneha@academia.com',
        passwordHash: await hash('student123'),
        studentDetails: {
            feePaymentType: 'QUARTERLY',
            parentContact: '+91-9876543211',
        },
        verified: true,
        authProvider: 'local',
    });
    console.log('👩‍🎓 Student users created');
    // ─── Create Organization ──────────────────────────────────
    const org = await Organization_1.default.create({
        name: 'Academia Coaching Center',
        ownerId: owner._id,
        description: 'Flagship Science & Mathematics Coaching Institute',
    });
    console.log('🏫 Organization created:', org.name);
    // ─── Create Batch with Auto-Generated Invite Code ─────────
    const inviteCode = await (0, inviteCode_1.generateInviteCode)('Mathematics & Physics');
    const batch = await Batch_1.default.create({
        organizationId: org._id,
        name: 'Science Morning Batch',
        standard: 'Class 12',
        subject: 'Mathematics & Physics',
        totalCourseFee: 24000,
        timetable: [
            { day: 'Monday', startTime: '09:00', endTime: '10:30' },
            { day: 'Wednesday', startTime: '09:00', endTime: '10:30' },
            { day: 'Friday', startTime: '09:00', endTime: '10:30' },
        ],
        inviteCode,
        inviteCodeActive: true,
    });
    console.log('📚 Batch created:', batch.name, '| Invite Code:', batch.inviteCode);
    // ─── Create Active Enrollments ────────────────────────────
    await Enrollment_1.default.insertMany([
        { userId: teacher1._id, batchId: batch._id, role: 'TEACHER', status: 'ACTIVE' },
        { userId: student1._id, batchId: batch._id, role: 'STUDENT', status: 'ACTIVE' },
        { userId: student2._id, batchId: batch._id, role: 'STUDENT', status: 'ACTIVE' },
    ]);
    console.log('🔗 Enrollments created (Priya as Teacher; Aarav & Sneha as Students)');
    // ─── Create Sample Pending Request (Rahul wants to join) ──
    await EnrollmentRequest_1.default.create({
        userId: teacher2._id,
        batchId: batch._id,
        role: 'TEACHER',
        status: 'PENDING',
        inviteCode: batch.inviteCode,
        message: 'Joining as Physics faculty for the morning batch.',
    });
    console.log('📩 Pending EnrollmentRequest created for:', teacher2.email);
    // ─── Generate Fees ────────────────────────────────────────
    const startDate = new Date('2026-07-01');
    // Monthly fees for Aarav (24000 / 12 = 2000/month)
    const monthlyDues = (0, feeSplitService_1.splitFee)(24000, 'MONTHLY', startDate, 12);
    await Fee_1.default.insertMany(monthlyDues.map((d) => ({
        studentId: student1._id,
        batchId: batch._id,
        amount: d.amount,
        dueDate: d.dueDate,
        installmentNumber: d.installmentNumber,
        status: 'PENDING',
    })));
    // Quarterly fees for Sneha (24000 / 4 = 6000/quarter)
    const quarterlyDues = (0, feeSplitService_1.splitFee)(24000, 'QUARTERLY', startDate, 12);
    await Fee_1.default.insertMany(quarterlyDues.map((d) => ({
        studentId: student2._id,
        batchId: batch._id,
        amount: d.amount,
        dueDate: d.dueDate,
        installmentNumber: d.installmentNumber,
        status: 'PENDING',
    })));
    console.log('💰 Fee dues generated');
    console.log('\n✅ Seed completed successfully!');
    console.log('\n📋 Login Credentials (all verified):');
    console.log('  Owner of Academia Coaching Center → owner@academia.com / owner123');
    console.log('  Enrolled Teacher                  → priya@academia.com / teacher123');
    console.log('  Pending Teacher Request           → rahul@academia.com / teacher123');
    console.log('  Enrolled Student 1                → aarav@academia.com / student123');
    console.log('  Enrolled Student 2                → sneha@academia.com / student123');
    console.log(`  Batch Invite Code                 → ${batch.inviteCode}`);
    await mongoose_1.default.disconnect();
    process.exit(0);
};
seed().catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map