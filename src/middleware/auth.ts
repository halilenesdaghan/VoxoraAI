import { Response, NextFunction } from 'express';
import { UserRole } from '@prisma/client';
import { AuthRequest, AppError } from '../types';
import { JWTUtil } from '../utils/jwt';
import { ResponseUtil } from '../utils/response';

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'UNAUTHORIZED', 'No token provided');
    }

    const token = authHeader.substring(7);
    const payload = JWTUtil.verify(token);

    req.user = payload;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      ResponseUtil.error(res, error.code, error.message, error.statusCode);
    } else {
      next(error);
    }
  }
};

export const authorize = (...roles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      ResponseUtil.unauthorized(res, 'Authentication required');
      return;
    }

    if (!roles.includes(req.user.role)) {
      ResponseUtil.forbidden(res, 'Insufficient permissions');
      return;
    }

    next();
  };
};

export const checkTenantAccess = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    ResponseUtil.unauthorized(res, 'Authentication required');
    return;
  }

  const tenantId = req.params.tenantId || req.body.tenantId;

  if (tenantId && tenantId !== req.user.tenantId) {
    ResponseUtil.forbidden(res, 'Access to this tenant is not allowed');
    return;
  }

  next();
};
