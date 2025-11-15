import { Response, NextFunction } from 'express';
import { CarService } from '../services/car.service';
import { ResponseUtil } from '../utils/response';
import { AuthRequest } from '../types';
import { z } from 'zod';

const carService = new CarService();

export class CarController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { tenantId, brand, isAvailable } = req.query;

      const cars = await carService.getAll({
        tenantId: tenantId as string,
        brand: brand as string,
        isAvailable: isAvailable === 'true' ? true : isAvailable === 'false' ? false : undefined,
      });

      ResponseUtil.success(res, cars);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const car = await carService.getById(id);
      ResponseUtil.success(res, car);
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const car = await carService.create(req.body);
      ResponseUtil.created(res, car);
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const car = await carService.update(id, req.body);
      ResponseUtil.success(res, car);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await carService.delete(id);
      ResponseUtil.noContent(res);
    } catch (error) {
      next(error);
    }
  }

  async search(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { q, tenantId } = req.query;

      if (!q || typeof q !== 'string') {
        ResponseUtil.badRequest(res, 'Query parameter "q" is required');
        return;
      }

      const cars = await carService.search(q, tenantId as string);
      ResponseUtil.success(res, cars);
    } catch (error) {
      next(error);
    }
  }
}

// Validation schemas
export const createCarSchema = z.object({
  body: z.object({
    tenantId: z.string().uuid('Invalid tenant ID'),
    brand: z.string().min(1, 'Brand is required'),
    model: z.string().min(1, 'Model is required'),
    variant: z.string().optional(),
    year: z.number().int().min(1900).max(2100),
    price: z.number().positive('Price must be positive'),
    currency: z.string().length(3).optional(),
    stockCount: z.number().int().min(0).optional(),
    isAvailable: z.boolean().optional(),
    features: z.any().optional(),
    imageUrl: z.string().url('Invalid URL').optional(),
  }),
});

export const updateCarSchema = z.object({
  body: z.object({
    model: z.string().min(1).optional(),
    variant: z.string().optional(),
    year: z.number().int().min(1900).max(2100).optional(),
    price: z.number().positive().optional(),
    stockCount: z.number().int().min(0).optional(),
    isAvailable: z.boolean().optional(),
    features: z.any().optional(),
    imageUrl: z.string().url('Invalid URL').optional(),
  }),
});

export const carIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid car ID'),
  }),
});
