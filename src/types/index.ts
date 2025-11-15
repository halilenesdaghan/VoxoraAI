import { Request } from 'express';
import { UserRole } from '@prisma/client';

// ========================================
// AUTH TYPES
// ========================================

export interface JWTPayload {
  userId: string;
  tenantId: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user?: JWTPayload;
}

// ========================================
// API RESPONSE TYPES
// ========================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}

// ========================================
// ELEVENLABS TYPES
// ========================================

export interface ElevenLabsLLMResponse {
  intent: string;
  response: string;
  collectedData?: {
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
    licensePlate?: string;
    carModel?: string;
    appointmentDate?: string;
    appointmentTime?: string;
    serviceType?: string;
    complaintSubject?: string;
    complaintDescription?: string;
    carBrand?: string;
    carModelQuery?: string;
  };
  shouldTransferToHuman?: boolean;
  isOffensive?: boolean;
  confidence?: number;
}

export interface ConversationContext {
  tenantId: string;
  branchId?: string;
  callId: string;
  conversationHistory: Array<{
    speaker: 'AI' | 'CUSTOMER';
    message: string;
    timestamp: Date;
  }>;
  collectedData?: Record<string, any>;
  misunderstandingCount: number;
}

// ========================================
// CALL TYPES
// ========================================

export interface CallStartRequest {
  tenantId: string;
  branchId?: string;
  callerPhone: string;
  callerName?: string;
}

export interface CallMessageRequest {
  callId: string;
  message: string;
}

export interface CallEndRequest {
  callId: string;
  reason?: string;
}

// ========================================
// BUSINESS HOURS TYPES
// ========================================

export interface DaySchedule {
  open: string; // HH:mm format
  close: string; // HH:mm format
  isClosed?: boolean;
}

export interface BusinessHours {
  monday?: DaySchedule;
  tuesday?: DaySchedule;
  wednesday?: DaySchedule;
  thursday?: DaySchedule;
  friday?: DaySchedule;
  saturday?: DaySchedule;
  sunday?: DaySchedule;
}

// ========================================
// ERROR TYPES
// ========================================

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
