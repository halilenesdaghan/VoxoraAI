import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { ResponseUtil } from '../utils/response';
import { z } from 'zod';

const authService = new AuthService();

export class AuthController {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;

      const result = await authService.login(email, password);

      ResponseUtil.success(res, result);
    } catch (error) {
      next(error);
    }
  }

  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { tenantId, email, password, firstName, lastName, role } = req.body;

      const user = await authService.createUser({
        tenantId,
        email,
        password,
        firstName,
        lastName,
        role,
      });

      ResponseUtil.created(res, user);
    } catch (error) {
      next(error);
    }
  }
}

// Validation schemas
export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
  }),
});

export const registerSchema = z.object({
  body: z.object({
    tenantId: z.string().uuid('Invalid tenant ID'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    role: z.enum(['ADMIN', 'OPERATOR', 'VIEWER']).default('VIEWER'),
  }),
});
