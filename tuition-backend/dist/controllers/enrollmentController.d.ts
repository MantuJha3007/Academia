import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
export declare const requestEnrollment: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getMyEnrollmentRequests: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getOrgEnrollmentRequests: (req: AuthRequest, res: Response) => Promise<void>;
export declare const approveEnrollmentRequest: (req: AuthRequest, res: Response) => Promise<void>;
export declare const rejectEnrollmentRequest: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getMyBatches: (req: AuthRequest, res: Response) => Promise<void>;
export declare const directEnroll: (req: AuthRequest, res: Response) => Promise<void>;
export declare const removeEnrollment: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=enrollmentController.d.ts.map