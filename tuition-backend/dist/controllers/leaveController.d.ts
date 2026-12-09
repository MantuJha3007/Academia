import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
export declare const applyLeave: (req: AuthRequest, res: Response) => Promise<void>;
export declare const approveLeave: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getMyLeaves: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllLeaves: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=leaveController.d.ts.map