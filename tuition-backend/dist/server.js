"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const db_1 = require("./config/db");
const env_1 = require("./config/env");
const errorHandler_1 = require("./middleware/errorHandler");
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const organizationRoutes_1 = __importDefault(require("./routes/organizationRoutes"));
const enrollmentRoutes_1 = __importDefault(require("./routes/enrollmentRoutes"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const batchRoutes_1 = __importDefault(require("./routes/batchRoutes"));
const feeRoutes_1 = __importDefault(require("./routes/feeRoutes"));
const attendanceRoutes_1 = __importDefault(require("./routes/attendanceRoutes"));
const payrollRoutes_1 = __importDefault(require("./routes/payrollRoutes"));
const reviewRoutes_1 = __importDefault(require("./routes/reviewRoutes"));
const leaveRoutes_1 = __importDefault(require("./routes/leaveRoutes"));
const app = (0, express_1.default)();
app.set('trust proxy', 1);
const allowedOrigins = (env_1.env.FRONTEND_URL || 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
// ─── Middleware ───────────────────────────────────────────────
app.use((0, cors_1.default)({
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    credentials: true,
}));
app.use((0, cookie_parser_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// ─── Health Check ─────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// ─── Routes ───────────────────────────────────────────────────
app.use('/api/auth', authRoutes_1.default);
app.use('/api/orgs', organizationRoutes_1.default);
app.use('/api/enroll', enrollmentRoutes_1.default);
app.use('/api/users', userRoutes_1.default);
app.use('/api/batches', batchRoutes_1.default);
app.use('/api/fees', feeRoutes_1.default);
app.use('/api', attendanceRoutes_1.default); // handles /api/lectures/* and /api/attendance/*
app.use('/api/payroll', payrollRoutes_1.default);
app.use('/api/reviews', reviewRoutes_1.default);
app.use('/api/leave', leaveRoutes_1.default);
// ─── Error Handler (must be last) ─────────────────────────────
app.use(errorHandler_1.errorHandler);
// ─── Start ────────────────────────────────────────────────────
const start = async () => {
    await (0, db_1.connectDB)();
    app.listen(env_1.env.PORT, () => {
        console.log(`🚀 Server running on http://localhost:${env_1.env.PORT}`);
        console.log(`🌍 Environment: ${env_1.env.NODE_ENV}`);
    });
};
start();
//# sourceMappingURL=server.js.map