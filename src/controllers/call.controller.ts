import { Response, NextFunction } from 'express';
import { CallService } from '../services/call.service';
import { ResponseUtil } from '../utils/response';
import { AuthRequest } from '../types';
import { z } from 'zod';

const callService = new CallService();

export class CallController {
  async startCall(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { tenantId, branchId, callerPhone, callerName } = req.body;

      const call = await callService.startCall({
        tenantId,
        branchId,
        callerPhone,
        callerName,
      });

      ResponseUtil.created(res, call);
    } catch (error) {
      next(error);
    }
  }

  async processMessage(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { callId, message } = req.body;

      const result = await callService.processMessage(callId, message);

      ResponseUtil.success(res, result);
    } catch (error) {
      next(error);
    }
  }

  async endCall(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { callId, reason } = req.body;

      const call = await callService.endCall(callId, reason);

      ResponseUtil.success(res, call);
    } catch (error) {
      next(error);
    }
  }

  async transferCall(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { callId } = req.body;

      const call = await callService.transferCall(callId);

      ResponseUtil.success(res, call);
    } catch (error) {
      next(error);
    }
  }

  async createCallback(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const callback = await callService.createCallback(req.body);

      ResponseUtil.created(res, callback);
    } catch (error) {
      next(error);
    }
  }

  async getCalls(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const {
        tenantId,
        status,
        intent,
        startDate,
        endDate,
        page,
        limit,
      } = req.query;

      const result = await callService.getCalls({
        tenantId: tenantId as string,
        status: status as string,
        intent: intent as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
      });

      ResponseUtil.success(res, result.calls, 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  async getCallById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const call = await callService.getCallById(id);

      ResponseUtil.success(res, call);
    } catch (error) {
      next(error);
    }
  }

  async getCallTranscript(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const call = await callService.getCallById(id);

      ResponseUtil.success(res, {
        callId: call.id,
        transcripts: call.transcripts,
        summary: call.summary,
      });
    } catch (error) {
      next(error);
    }
  }
}

// Validation schemas
export const startCallSchema = z.object({
  body: z.object({
    tenantId: z.string().uuid('Invalid tenant ID'),
    branchId: z.string().uuid('Invalid branch ID').optional(),
    callerPhone: z.string().min(10, 'Invalid phone number'),
    callerName: z.string().optional(),
  }),
});

export const processMessageSchema = z.object({
  body: z.object({
    callId: z.string().uuid('Invalid call ID'),
    message: z.string().min(1, 'Message cannot be empty'),
  }),
});

export const endCallSchema = z.object({
  body: z.object({
    callId: z.string().uuid('Invalid call ID'),
    reason: z.string().optional(),
  }),
});

export const transferCallSchema = z.object({
  body: z.object({
    callId: z.string().uuid('Invalid call ID'),
  }),
});

export const createCallbackSchema = z.object({
  body: z.object({
    tenantId: z.string().uuid('Invalid tenant ID'),
    branchId: z.string().uuid('Invalid branch ID').optional(),
    customerName: z.string().min(1, 'Customer name is required'),
    customerPhone: z.string().min(10, 'Invalid phone number'),
    preferredTime: z.string().datetime().optional(),
    reason: z.string().optional(),
  }),
});

export const callIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid call ID'),
  }),
});
