import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware.js';
import { User } from '../models/user.model.js';
import { Role } from '../models/role.model.js';
import { Permission } from '../models/permission.model.js';

/**
 * Middleware to restrict endpoints to users who possess a specific permission.
 * Fetch the user's role and associated permissions dynamically to verify.
 */
export function requirePermission(permissionName: string) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized: No active session' });
        return;
      }

      // Fetch user with role and permissions
      const user = await User.findByPk(req.user.userId, {
        include: [
          {
            model: Role,
            as: 'role',
            include: [
              {
                model: Permission,
                as: 'permissions',
                attributes: ['name'],
              },
            ],
          },
        ],
      });

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      const roleObj = (user as any).role;
      if (!roleObj) {
        res.status(403).json({ error: 'Forbidden: No role assigned' });
        return;
      }

      const permissions = roleObj.permissions || [];
      const hasPermission = permissions.some((p: any) => p.name === permissionName);

      if (!hasPermission) {
        res.status(403).json({ error: `Forbidden: Missing required permission: ${permissionName}` });
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
