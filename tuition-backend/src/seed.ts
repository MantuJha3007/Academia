/**
 * Seed script: populates a sample multi-tenant hierarchy for testing
 * Run: npm run seed
 */
import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from './config/env';
import User from './models/User';
import Organization from './models/Organization';
import Batch from './models/Batch';
import Enrollment from './models/Enrollment';
import EnrollmentRequest from './models/EnrollmentRequest';
import Fee from './models/Fee';
import Session from './models/Session';
import Otp from './models/Otp';
import LectureLog from './models/LectureLog';
import Attendance from './models/Attendance';
import Leave from './models/Leave';
import Review from './models/Review';
import { splitFee } from './services/feeSplitService';
import { generateInviteCode } from './utils/inviteCode';

const seed = async () => {
  await mongoose.connect(env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Organization.deleteMany({}),
    Batch.deleteMany({}),
    Enrollment.deleteMany({}),
    EnrollmentRequest.deleteMany({}),
    Fee.deleteMany({}),
    Session.deleteMany({}),
    Otp.deleteMany({}),
    LectureLog.deleteMany({}),
    Attendance.deleteMany({}),
    Leave.deleteMany({}),
    Review.deleteMany({}),
  ]);
  console.log('🗑  Cleared existing data');

  const hash = (pw: string) => bcrypt.hash(pw, 12);

  // ─── Create Users (no fixed role on User!) ────────────────
  const owner = await User.create({
    name: 'Mantu Jha',
    email: 'owner@academia.com',
    passwordHash: await hash('owner123'),
    designation: 'Principal',
    verified: true,
    authProvider: 'local',
  });
  console.log('👑 Owner user created:', owner.email);

  const teacher1 = await User.create({
    name: 'Priya Sharma',
    email: 'priya@academia.com',
    passwordHash: await hash('teacher123'),
    designation: 'Mathematics Teacher',
    hourlyRate: 500,
    verified: true,
    authProvider: 'local',
  });

  const teacher2 = await User.create({
    name: 'Rahul Verma',
    email: 'rahul@academia.com',
    passwordHash: await hash('teacher123'),
    designation: 'Physics Teacher',
    hourlyRate: 450,
    verified: true,
    authProvider: 'local',
  });
  console.log('👩‍🏫 Teacher users created');

  const student1 = await User.create({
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

  const student2 = await User.create({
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
  const org = await Organization.create({
    name: 'Academia Coaching Center',
    ownerId: owner._id,
    description: 'Flagship Science & Mathematics Coaching Institute',
  });
  console.log('🏫 Organization created:', org.name);

  // ─── Create Batch with Auto-Generated Invite Code ─────────
  const inviteCode = await generateInviteCode('Mathematics & Physics');
  const batch = await Batch.create({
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
  await Enrollment.insertMany([
    { userId: teacher1._id, batchId: batch._id, role: 'TEACHER', status: 'ACTIVE' },
    { userId: student1._id, batchId: batch._id, role: 'STUDENT', status: 'ACTIVE' },
    { userId: student2._id, batchId: batch._id, role: 'STUDENT', status: 'ACTIVE' },
  ]);
  console.log('🔗 Enrollments created (Priya as Teacher; Aarav & Sneha as Students)');

  // ─── Create Sample Pending Request (Rahul wants to join) ──
  await EnrollmentRequest.create({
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
  const monthlyDues = splitFee(24000, 'MONTHLY', startDate, 12);
  await Fee.insertMany(
    monthlyDues.map((d) => ({
      studentId: student1._id,
      batchId: batch._id,
      amount: d.amount,
      dueDate: d.dueDate,
      installmentNumber: d.installmentNumber,
      status: 'PENDING',
    }))
  );

  // Quarterly fees for Sneha (24000 / 4 = 6000/quarter)
  const quarterlyDues = splitFee(24000, 'QUARTERLY', startDate, 12);
  await Fee.insertMany(
    quarterlyDues.map((d) => ({
      studentId: student2._id,
      batchId: batch._id,
      amount: d.amount,
      dueDate: d.dueDate,
      installmentNumber: d.installmentNumber,
      status: 'PENDING',
    }))
  );
  console.log('💰 Fee dues generated');

  console.log('\n✅ Seed completed successfully!');
  console.log('\n📋 Login Credentials (all verified):');
  console.log('  Owner of Academia Coaching Center → owner@academia.com / owner123');
  console.log('  Enrolled Teacher                  → priya@academia.com / teacher123');
  console.log('  Pending Teacher Request           → rahul@academia.com / teacher123');
  console.log('  Enrolled Student 1                → aarav@academia.com / student123');
  console.log('  Enrolled Student 2                → sneha@academia.com / student123');
  console.log(`  Batch Invite Code                 → ${batch.inviteCode}`);

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
