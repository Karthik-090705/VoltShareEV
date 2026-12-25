import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'BORROWER' | 'CHARGER_GIVER' | 'SUPER_ADMIN';
    activeRole?: 'BORROWER' | 'CHARGER_GIVER' | 'SUPER_ADMIN';
    roles?: ('BORROWER' | 'CHARGER_GIVER' | 'SUPER_ADMIN')[];
    name: string;
  };
}

export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const secret = process.env.JWT_SECRET || 'voltshare_jwt_ultra_secure_secret_token_2026_dev';
    const decoded = jwt.verify(token, secret) as any;
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.activeRole || decoded.role,
      activeRole: decoded.activeRole || decoded.role,
      roles: decoded.roles || [decoded.role],
      name: decoded.name,
    };
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

export const requireRole = (...roles: ('BORROWER' | 'CHARGER_GIVER' | 'SUPER_ADMIN')[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }
    // Super admins always have universal access
    if (
      req.user.role === 'SUPER_ADMIN' ||
      req.user.roles?.includes('SUPER_ADMIN') ||
      req.user.email === 'admin@voltshare.com'
    ) {
      return next();
    }
    const userRoles = req.user.roles || [req.user.role];
    const hasPermission = roles.some(
      (r) => userRoles.includes(r) || req.user?.role === r || req.user?.activeRole === r
    );
    if (!hasPermission) {
      res.status(403).json({
        success: false,
        message: `Forbidden. Role '${req.user.role}' does not have required permissions.`,
      });
      return;
    }
    next();
  };
};

export const optionalAuth = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.split(' ')[1];
  try {
    const secret = process.env.JWT_SECRET || 'voltshare_jwt_ultra_secure_secret_token_2026_dev';
    const decoded = jwt.verify(token, secret) as any;
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      name: decoded.name,
    };
  } catch (err) {
    // proceed without user
  }
  next();
};
