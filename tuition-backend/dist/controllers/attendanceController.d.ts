import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
export declare const startLecture: (req: AuthRequest, res: Response) => Promise<void>;
export declare const endLecture: (req: AuthRequest, res: Response) => Promise<void>;
export declare const markAttendance: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAttendanceReport: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=attendanceController.d.ts.map