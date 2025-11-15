import { Response, NextFunction } from 'express';
import { TenantService } from '../services/tenant.service';
import { ResponseUtil } from '../utils/response';
import { AuthRequest } from '../types';
import { z } from 'zod';

const tenantService = new TenantService();

export class TenantController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const tenants = await tenantService.getAll();
      ResponseUtil.success(res, tenants);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const tenant = await tenantService.getById(id);
      ResponseUtil.success(res, tenant);
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name, slug, brand } = req.body;
      const tenant = await tenantService.create({ name, slug, brand });
      ResponseUtil.created(res, tenant);
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { name, brand, isActive } = req.body;
      const tenant = await tenantService.update(id, { name, brand, isActive });
      ResponseUtil.success(res, tenant);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await tenantService.delete(id);
      ResponseUtil.noContent(res);
    } catch (error) {
      next(error);
    }
  }
}

// Validation schemas
export const createTenantSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    slug: z
      .string()
      .min(1, 'Slug is required')
      .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
    brand: z.string().min(1, 'Brand is required'),
  }),
});

export const updateTenantSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    brand: z.string().min(1).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const tenantIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid tenant ID'),
  }),
});
