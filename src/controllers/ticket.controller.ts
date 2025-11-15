import { Response, NextFunction } from 'express';
import { TicketService } from '../services/ticket.service';
import { ResponseUtil } from '../utils/response';
import { AuthRequest } from '../types';
import { z } from 'zod';
import { TicketStatus, TicketPriority } from '@prisma/client';

const ticketService = new TicketService();

export class TicketController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { tenantId, status, priority, page, limit } = req.query;

      const result = await ticketService.getAll({
        tenantId: tenantId as string,
        status: status as TicketStatus,
        priority: priority as TicketPriority,
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
      });

      ResponseUtil.success(res, result.tickets, 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const ticket = await ticketService.getById(id);
      ResponseUtil.success(res, ticket);
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const ticket = await ticketService.create(req.body);
      ResponseUtil.created(res, ticket);
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const ticket = await ticketService.update(id, req.body);
      ResponseUtil.success(res, ticket);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await ticketService.delete(id);
      ResponseUtil.noContent(res);
    } catch (error) {
      next(error);
    }
  }
}

// Validation schemas
export const createTicketSchema = z.object({
  body: z.object({
    tenantId: z.string().uuid('Invalid tenant ID'),
    callId: z.string().uuid('Invalid call ID').optional(),
    customerName: z.string().min(1, 'Customer name is required'),
    customerPhone: z.string().min(10, 'Invalid phone number'),
    customerEmail: z.string().email('Invalid email').optional(),
    subject: z.string().min(1, 'Subject is required'),
    description: z.string().min(1, 'Description is required'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  }),
});

export const updateTicketSchema = z.object({
  body: z.object({
    status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
    resolution: z.string().optional(),
  }),
});

export const ticketIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid ticket ID'),
  }),
});
