import { Response, NextFunction } from 'express';
import { BranchService } from '../services/branch.service';
import { ResponseUtil } from '../utils/response';
import { AuthRequest } from '../types';
import { z } from 'zod';

const branchService = new BranchService();

export class BranchController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { tenantId } = req.query;
      const branches = await branchService.getAll(tenantId as string);
      ResponseUtil.success(res, branches);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const branch = await branchService.getById(id);
      ResponseUtil.success(res, branch);
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const branch = await branchService.create(req.body);
      ResponseUtil.created(res, branch);
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const branch = await branchService.update(id, req.body);
      ResponseUtil.success(res, branch);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await branchService.delete(id);
      ResponseUtil.noContent(res);
    } catch (error) {
      next(error);
    }
  }
}

// Validation schemas
const dayScheduleSchema = z.object({
  open: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)'),
  close: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)'),
  isClosed: z.boolean().optional(),
});

const businessHoursSchema = z.object({
  monday: dayScheduleSchema.optional(),
  tuesday: dayScheduleSchema.optional(),
  wednesday: dayScheduleSchema.optional(),
  thursday: dayScheduleSchema.optional(),
  friday: dayScheduleSchema.optional(),
  saturday: dayScheduleSchema.optional(),
  sunday: dayScheduleSchema.optional(),
});

export const createBranchSchema = z.object({
  body: z.object({
    tenantId: z.string().uuid('Invalid tenant ID'),
    name: z.string().min(1, 'Name is required'),
    address: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().email('Invalid email').optional(),
    businessHours: businessHoursSchema.optional(),
    greetingText: z.string().optional(),
  }),
});

export const updateBranchSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    address: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().email('Invalid email').optional(),
    businessHours: businessHoursSchema.optional(),
    greetingText: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const branchIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid branch ID'),
  }),
});
