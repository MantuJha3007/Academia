"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET', 'PORT'];
// Google vars are optional in development (features degrade gracefully),
// but required in production.
const googleEnvVars = [
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'GOOGLE_REFRESH_TOKEN',
    'GOOGLE_USER',
    'GOOGLE_CALLBACK_URL',
    'FRONTEND_URL',
];
for (const key of requiredEnvVars) {
    if (!process.env[key]) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
}
if (process.env.NODE_ENV === 'production') {
    for (const key of googleEnvVars) {
        if (!process.env[key]) {
            throw new Error(`Missing required environment variable for production: ${key}`);
        }
    }
}
exports.env = {
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    PORT: parseInt(process.env.PORT || '5000', 10),
    NODE_ENV: process.env.NODE_ENV || 'development',
    // Google OAuth2 + Gmail API
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '',
    GOOGLE_REFRESH_TOKEN: process.env.GOOGLE_REFRESH_TOKEN || '',
    GOOGLE_USER: process.env.GOOGLE_USER || '',
    GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
    FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',
};
//# sourceMappingURL=env.js.map