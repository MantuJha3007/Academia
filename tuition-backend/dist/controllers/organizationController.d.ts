import { Response } from 'express';
import { OrgRequest } from '../middleware/orgGuard';
export declare const createOrganization: (req: OrgRequest, res: Response) => Promise<void>;
export declare const getMyOrganizations: (req: OrgRequest, res: Response) => Promise<void>;
export declare const getOrganizationById: (req: OrgRequest, res: Response) => Promise<void>;
export declare const updateOrganization: (req: OrgRequest, res: Response) => Promise<void>;
export declare const deactivateOrganization: (req: OrgRequest, res: Response) => Promise<void>;
export declare const getOrganizationMembers: (req: OrgRequest, res: Response) => Promise<void>;
export declare const getOrganizationDashboard: (req: OrgRequest, res: Response) => Promise<void>;
//# sourceMappingURL=organizationController.d.ts.map