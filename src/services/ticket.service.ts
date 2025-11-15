import prisma from '../config/database';
import { AppError } from '../types';
import { TicketStatus, TicketPriority } from '@prisma/client';

export class TicketService {
  async getAll(filters: {
    tenantId?: string;
    status?: TicketStatus;
    priority?: TicketPriority;
    page?: number;
    limit?: number;
  }) {
    const { tenantId, status, priority, page = 1, limit = 20 } = filters;

    const where: any = {};

    if (tenantId) where.tenantId = tenantId;
    if (status) where.status = status;
    if (priority) where.priority = priority;

    const [tickets, total] = await Promise.all([
      prisma.ticket.findMany({
        where,
        include: {
          tenant: {
            select: {
              id: true,
              name: true,
              brand: true,
            },
          },
          call: {
            select: {
              id: true,
              callerPhone: true,
              createdAt: true,
            },
          },
        },
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.ticket.count({ where }),
    ]);

    return {
      tickets,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getById(id: string) {
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            brand: true,
          },
        },
        call: {
          select: {
            id: true,
            callerPhone: true,
            createdAt: true,
          },
        },
      },
    });

    if (!ticket) {
      throw new AppError(404, 'TICKET_NOT_FOUND', 'Ticket not found');
    }

    return ticket;
  }

  async create(data: {
    tenantId: string;
    callId?: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    subject: string;
    description: string;
    priority?: TicketPriority;
  }) {
    // Verify tenant exists
    const tenant = await prisma.tenant.findUnique({
      where: { id: data.tenantId },
    });

    if (!tenant) {
      throw new AppError(404, 'TENANT_NOT_FOUND', 'Tenant not found');
    }

    const ticket = await prisma.ticket.create({
      data: {
        ...data,
        priority: data.priority || 'MEDIUM',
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

    return ticket;
  }

  async update(
    id: string,
    data: {
      status?: TicketStatus;
      priority?: TicketPriority;
      resolution?: string;
    }
  ) {
    const ticket = await prisma.ticket.findUnique({
      where: { id },
    });

    if (!ticket) {
      throw new AppError(404, 'TICKET_NOT_FOUND', 'Ticket not found');
    }

    const updateData: any = { ...data };

    // If status is being changed to RESOLVED or CLOSED, set resolvedAt
    if (data.status === 'RESOLVED' || data.status === 'CLOSED') {
      updateData.resolvedAt = new Date();
    }

    return prisma.ticket.update({
      where: { id },
      data: updateData,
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
  }

  async delete(id: string) {
    const ticket = await prisma.ticket.findUnique({
      where: { id },
    });

    if (!ticket) {
      throw new AppError(404, 'TICKET_NOT_FOUND', 'Ticket not found');
    }

    await prisma.ticket.delete({ where: { id } });
  }
}
