import prisma from '../config/database';
import { AppError } from '../types';
import { ElevenLabsService } from './elevenlabs.service';
import { env } from '../config/env';
import logger from '../utils/logger';

const elevenLabsService = new ElevenLabsService();

export class CallService {
  /**
   * Start a new call
   */
  async startCall(data: { tenantId: string; branchId?: string; callerPhone: string; callerName?: string }) {
    // Verify tenant exists and is active
    const tenant = await prisma.tenant.findUnique({
      where: { id: data.tenantId },
    });

    if (!tenant || !tenant.isActive) {
      throw new AppError(400, 'TENANT_INACTIVE', 'Tenant is not active');
    }

    // If branchId provided, verify it exists
    if (data.branchId) {
      const branch = await prisma.branch.findUnique({
        where: { id: data.branchId },
      });

      if (!branch || !branch.isActive) {
        throw new AppError(400, 'BRANCH_INACTIVE', 'Branch is not active');
      }
    }

    const call = await prisma.call.create({
      data: {
        tenantId: data.tenantId,
        branchId: data.branchId,
        callerPhone: data.callerPhone,
        callerName: data.callerName,
        status: 'IN_PROGRESS',
      },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            brand: true,
          },
        },
      },
    });

    // Create initial greeting transcript
    await prisma.transcript.create({
      data: {
        callId: call.id,
        speaker: 'AI',
        message: `Merhaba, ${tenant.name} servisine hoş geldiniz. Size nasıl yardımcı olabilirim?`,
        expiresAt: this.calculateExpiryDate(),
      },
    });

    logger.info('Call started', {
      callId: call.id,
      tenantId: data.tenantId,
      callerPhone: data.callerPhone,
    });

    return call;
  }

  /**
   * Process incoming message in a call
   */
  async processMessage(callId: string, message: string) {
    const call = await prisma.call.findUnique({
      where: { id: callId },
      include: {
        transcripts: {
          orderBy: { timestamp: 'asc' },
        },
      },
    });

    if (!call) {
      throw new AppError(404, 'CALL_NOT_FOUND', 'Call not found');
    }

    if (call.status !== 'IN_PROGRESS') {
      throw new AppError(400, 'CALL_NOT_ACTIVE', 'Call is not active');
    }

    // Save customer message to transcript
    await prisma.transcript.create({
      data: {
        callId: call.id,
        speaker: 'CUSTOMER',
        message,
        expiresAt: this.calculateExpiryDate(),
      },
    });

    // Prepare conversation context
    const context = {
      tenantId: call.tenantId,
      branchId: call.branchId || undefined,
      callId: call.id,
      conversationHistory: call.transcripts.map((t) => ({
        speaker: t.speaker,
        message: t.message,
        timestamp: t.timestamp,
      })),
      misunderstandingCount: call.misunderstandingCount,
    };

    // Process through ElevenLabs LLM
    const llmResponse = await elevenLabsService.processMessage(message, context);

    // Update call with intent and flags
    const updateData: any = {
      intent: llmResponse.intent,
    };

    // Handle misunderstanding
    if (llmResponse.intent === 'UNKNOWN') {
      updateData.misunderstandingCount = call.misunderstandingCount + 1;

      // Auto-transfer if misunderstanding threshold reached
      if (updateData.misunderstandingCount >= env.call.maxMisunderstandingCount) {
        updateData.isTransferredToHuman = true;
        updateData.intent = 'HUMAN_HANDOVER';
        llmResponse.shouldTransferToHuman = true;
      }
    }

    // Handle offensive language
    if (llmResponse.isOffensive) {
      updateData.isOffensiveDetected = true;
      updateData.isTransferredToHuman = true;
    }

    // Update call
    const updatedCall = await prisma.call.update({
      where: { id: callId },
      data: updateData,
    });

    // Save AI response to transcript
    await prisma.transcript.create({
      data: {
        callId: call.id,
        speaker: 'AI',
        message: llmResponse.response,
        expiresAt: this.calculateExpiryDate(),
      },
    });

    logger.info('Message processed', {
      callId,
      intent: llmResponse.intent,
      shouldTransfer: llmResponse.shouldTransferToHuman,
    });

    return {
      call: updatedCall,
      response: llmResponse.response,
      intent: llmResponse.intent,
      shouldTransferToHuman: llmResponse.shouldTransferToHuman,
      collectedData: llmResponse.collectedData,
    };
  }

  /**
   * End a call
   */
  async endCall(callId: string, reason?: string) {
    const call = await prisma.call.findUnique({
      where: { id: callId },
      include: {
        transcripts: true,
      },
    });

    if (!call) {
      throw new AppError(404, 'CALL_NOT_FOUND', 'Call not found');
    }

    const duration = Math.floor((Date.now() - call.startedAt.getTime()) / 1000);

    // Generate AI summary of the call
    const summary = this.generateCallSummary(call);

    const updatedCall = await prisma.call.update({
      where: { id: callId },
      data: {
        status: 'COMPLETED',
        endedAt: new Date(),
        duration,
        summary,
      },
    });

    logger.info('Call ended', {
      callId,
      duration,
      intent: call.intent,
    });

    return updatedCall;
  }

  /**
   * Transfer call to human operator
   */
  async transferCall(callId: string) {
    const call = await prisma.call.findUnique({
      where: { id: callId },
    });

    if (!call) {
      throw new AppError(404, 'CALL_NOT_FOUND', 'Call not found');
    }

    const updatedCall = await prisma.call.update({
      where: { id: callId },
      data: {
        status: 'TRANSFERRED',
        isTransferredToHuman: true,
      },
    });

    // Add transfer message to transcript
    await prisma.transcript.create({
      data: {
        callId: call.id,
        speaker: 'AI',
        message: 'Sizi bir müşteri temsilcimize aktarıyorum. Lütfen bekleyiniz...',
        expiresAt: this.calculateExpiryDate(),
      },
    });

    logger.info('Call transferred to human', { callId });

    return updatedCall;
  }

  /**
   * Create callback request (for off-hours calls)
   */
  async createCallback(data: {
    tenantId: string;
    branchId?: string;
    customerName: string;
    customerPhone: string;
    preferredTime?: Date;
    reason?: string;
  }) {
    const callback = await prisma.callbackRequest.create({
      data: {
        tenantId: data.tenantId,
        branchId: data.branchId,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        preferredTime: data.preferredTime,
        reason: data.reason,
      },
    });

    logger.info('Callback request created', {
      callbackId: callback.id,
      customerPhone: data.customerPhone,
    });

    return callback;
  }

  /**
   * Get all calls with filters
   */
  async getCalls(filters: {
    tenantId?: string;
    status?: string;
    intent?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  }) {
    const { tenantId, status, intent, startDate, endDate, page = 1, limit = 20 } = filters;

    const where: any = {};

    if (tenantId) where.tenantId = tenantId;
    if (status) where.status = status;
    if (intent) where.intent = intent;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [calls, total] = await Promise.all([
      prisma.call.findMany({
        where,
        include: {
          tenant: {
            select: {
              id: true,
              name: true,
              brand: true,
            },
          },
          _count: {
            select: {
              transcripts: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.call.count({ where }),
    ]);

    return {
      calls,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get call by ID with transcript
   */
  async getCallById(callId: string) {
    const call = await prisma.call.findUnique({
      where: { id: callId },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            brand: true,
          },
        },
        transcripts: {
          orderBy: {
            timestamp: 'asc',
          },
        },
        appointment: true,
        ticket: true,
      },
    });

    if (!call) {
      throw new AppError(404, 'CALL_NOT_FOUND', 'Call not found');
    }

    return call;
  }

  /**
   * Calculate expiry date for transcript (retention policy)
   */
  private calculateExpiryDate(): Date {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + env.call.transcriptRetentionDays);
    return expiryDate;
  }

  /**
   * Generate AI summary of the call
   * TODO: Use actual LLM for summarization
   */
  private generateCallSummary(call: any): string {
    const intent = call.intent;
    const transcriptCount = call.transcripts.length;
    const wasTransferred = call.isTransferredToHuman;

    let summary = `Çağrı ${call.callerPhone} numarasından geldi. `;

    if (intent === 'APPOINTMENT_CREATE') {
      summary += 'Müşteri randevu oluşturmak istedi.';
    } else if (intent === 'COMPLAINT_CREATE') {
      summary += 'Müşteri şikayet bildirdi.';
    } else if (intent === 'NEW_CAR_PRICE_STOCK') {
      summary += 'Müşteri yeni araç fiyat bilgisi istedi.';
    } else if (intent === 'INFO_GENERAL') {
      summary += 'Müşteri genel bilgi talep etti.';
    } else {
      summary += 'Çağrı amacı belirlenemedi.';
    }

    if (wasTransferred) {
      summary += ' Çağrı insan operatöre aktarıldı.';
    }

    summary += ` Toplam ${transcriptCount} mesaj alışverişi yapıldı.`;

    return summary;
  }
}
