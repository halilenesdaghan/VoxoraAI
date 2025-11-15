import { Response, NextFunction } from 'express';
import { AppointmentService } from '../services/appointment.service';
import { ResponseUtil } from '../utils/response';
import { AuthRequest } from '../types';
import { z } from 'zod';
import { AppointmentStatus } from '@prisma/client';

const appointmentService = new AppointmentService();

export class AppointmentController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { tenantId, branchId, status, startDate, endDate, page, limit } = req.query;

      const result = await appointmentService.getAll({
        tenantId: tenantId as string,
        branchId: branchId as string,
        status: status as AppointmentStatus,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
      });

      ResponseUtil.success(res, result.appointments, 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const appointment = await appointmentService.getById(id);
      ResponseUtil.success(res, appointment);
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const appointment = await appointmentService.create(req.body);
      ResponseUtil.created(res, appointment);
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const appointment = await appointmentService.update(id, req.body);
      ResponseUtil.success(res, appointment);
    } catch (error) {
      next(error);
    }
  }

  async cancel(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const appointment = await appointmentService.cancel(id);
      ResponseUtil.success(res, appointment);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await appointmentService.delete(id);
      ResponseUtil.noContent(res);
    } catch (error) {
      next(error);
    }
  }
}

// Validation schemas
export const createAppointmentSchema = z.object({
  body: z.object({
    tenantId: z.string().uuid('Invalid tenant ID'),
    branchId: z.string().uuid('Invalid branch ID'),
    callId: z.string().uuid('Invalid call ID').optional(),
    customerName: z.string().min(1, 'Customer name is required'),
    customerPhone: z.string().min(10, 'Invalid phone number'),
    customerEmail: z.string().email('Invalid email').optional(),
    licensePlate: z.string().optional(),
    carModel: z.string().optional(),
    carYear: z.number().int().min(1900).max(2100).optional(),
    scheduledAt: z.string().datetime('Invalid date format'),
    serviceType: z.string().optional(),
    notes: z.string().optional(),
  }),
});

export const updateAppointmentSchema = z.object({
  body: z.object({
    scheduledAt: z.string().datetime('Invalid date format').optional(),
    serviceType: z.string().optional(),
    notes: z.string().optional(),
    status: z.enum(['SCHEDULED', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW']).optional(),
  }),
});

export const appointmentIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid appointment ID'),
  }),
});
