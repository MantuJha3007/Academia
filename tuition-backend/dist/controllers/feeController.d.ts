import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
export declare const generateFees: (req: AuthRequest, res: Response) => Promise<void>;
export declare const markFeePaid: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getStudentFees: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getProfitDashboard: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=feeController.d.ts.map