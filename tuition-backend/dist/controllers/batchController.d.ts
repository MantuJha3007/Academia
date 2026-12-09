import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
export declare const createBatch: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getOrgBatches: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAllBatches: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getBatchById: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateBatch: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateTimetable: (req: AuthRequest, res: Response) => Promise<void>;
export declare const regenerateInviteCode: (req: AuthRequest, res: Response) => Promise<void>;
export declare const toggleInviteCode: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=batchController.d.ts.map