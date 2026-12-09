import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/authRoutes';
import organizationRoutes from './routes/organizationRoutes';
import enrollmentRoutes from './routes/enrollmentRoutes';
import userRoutes from './routes/userRoutes';
import batchRoutes from './routes/batchRoutes';
import feeRoutes from './routes/feeRoutes';
import attendanceRoutes from './routes/attendanceRoutes';
import payrollRoutes from './routes/payrollRoutes';
import reviewRoutes from './routes/reviewRoutes';
import leaveRoutes from './routes/leaveRoutes';

const app = express();
app.set('trust proxy', 1);

const allowedOrigins = (env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ─────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Routes ───────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/orgs', organizationRoutes);
app.use('/api/enroll', enrollmentRoutes);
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
