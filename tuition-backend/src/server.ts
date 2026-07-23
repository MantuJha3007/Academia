import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import Batch from './models/Batch';

import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import batchRoutes from './routes/batchRoutes';
import feeRoutes from './routes/feeRoutes';
import attendanceRoutes from './routes/attendanceRoutes';
import payrollRoutes from './routes/payrollRoutes';
import reviewRoutes from './routes/reviewRoutes';
import leaveRoutes from './routes/leaveRoutes';

const app = express();

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ─────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Public: list batches for registration form ────────────────
app.get('/api/public/batches', async (_req, res) => {
  try {
    const batches = await Batch.find().select('name standard subject totalCourseFee').sort({ name: 1 });
    res.json({ success: true, data: batches });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});


// ─── Routes ───────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api', attendanceRoutes);       // handles /api/lectures/* and /api/attendance/*
app.use('/api/payroll', payrollRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/leave', leaveRoutes);

// ─── Error Handler (must be last) ─────────────────────────────
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────
const start = async () => {
  await connectDB();
  app.listen(env.PORT, () => {
    console.log(`🚀 Server running on http://localhost:${env.PORT}`);
    console.log(`🌍 Environment: ${env.NODE_ENV}`);
  });
};

start();
