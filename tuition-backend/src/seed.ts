/**
 * Seed script: populates a sample hierarchy for testing
 * Run: npx ts-node src/seed.ts
 */
import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from './config/env';
import User from './models/User';
import Batch from './models/Batch';
import Fee from './models/Fee';
import { splitFee } from './services/feeSplitService';

const seed = async () => {
  await mongoose.connect(env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Batch.deleteMany({}),
    Fee.deleteMany({}),
  ]);
  console.log('🗑  Cleared existing data');

  const hash = (pw: string) => bcrypt.hash(pw, 12);

  // ─── Create Owner ─────────────────────────────────────────
  const owner = await User.create({
    name: 'Mantu Jha',
    email: 'owner@academia.com',
    passwordHash: await hash('owner123'),
    role: 'OWNER',
    designation: 'Principal',
  });
  console.log('👑 Owner created:', owner.email);

  // ─── Create Teachers ──────────────────────────────────────
  const teacher1 = await User.create({
    name: 'Priya Sharma',
    email: 'priya@academia.com',
    passwordHash: await hash('teacher123'),
    role: 'TEACHER',
    designation: 'Mathematics Teacher',
    hourlyRate: 500,
  });

  const teacher2 = await User.create({
    name: 'Rahul Verma',
    email: 'rahul@academia.com',
    passwordHash: await hash('teacher123'),
    role: 'TEACHER',
    designation: 'Physics Teacher',
    hourlyRate: 450,
  });
  console.log('👩‍🏫 Teachers created');

  // ─── Create Batch (Standard 12 → Physics → Morning Batch) ─
  const batch = await Batch.create({
    name: 'Science Morning Batch',
    standard: 'Class 12',
    subject: 'Mathematics & Physics',
    teacherId: teacher1._id,
    totalCourseFee: 24000,
    timetable: [
      { day: 'Monday', startTime: '09:00', endTime: '10:30' },
      { day: 'Wednesday', startTime: '09:00', endTime: '10:30' },
      { day: 'Friday', startTime: '09:00', endTime: '10:30' },
    ],
  });
  console.log('📚 Batch created:', batch.name);

  // ─── Create Students ──────────────────────────────────────
  const student1 = await User.create({
    name: 'Aarav Singh',
    email: 'aarav@academia.com',
    passwordHash: await hash('student123'),
    role: 'STUDENT',
    studentDetails: {
      batchId: batch._id,
      feePaymentType: 'MONTHLY',
      parentContact: '+91-9876543210',
    },
  });

  const student2 = await User.create({
    name: 'Sneha Patel',
    email: 'sneha@academia.com',
    passwordHash: await hash('student123'),
    role: 'STUDENT',
    studentDetails: {
      batchId: batch._id,
      feePaymentType: 'QUARTERLY',
      parentContact: '+91-9876543211',
    },
  });
  console.log('👩‍🎓 Students created');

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
  console.log('\n📋 Login Credentials:');
  console.log('  Owner   → owner@academia.com     / owner123');
  console.log('  Teacher → priya@academia.com      / teacher123');
  console.log('  Teacher → rahul@academia.com      / teacher123');
  console.log('  Student → aarav@academia.com      / student123');
  console.log('  Student → sneha@academia.com      / student123');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
