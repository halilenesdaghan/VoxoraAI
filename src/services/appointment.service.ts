import prisma from '../config/database';
import { AppError } from '../types';
import { AppointmentStatus } from '@prisma/client';

export class AppointmentService {
  async getAll(filters: {
    tenantId?: string;
    branchId?: string;
    status?: AppointmentStatus;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  }) {
    const { tenantId, branchId, status, startDate, endDate, page = 1, limit = 20 } = filters;

    const where: any = {};

    if (tenantId) where.tenantId = tenantId;
    if (branchId) where.branchId = branchId;
    if (status) where.status = status;
    if (startDate || endDate) {
      where.scheduledAt = {};
      if (startDate) where.scheduledAt.gte = startDate;
      if (endDate) where.scheduledAt.lte = endDate;
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        include: {
          tenant: {
            select: {
              id: true,
              name: true,
              brand: true,
            },
          },
          branch: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
        orderBy: {
          scheduledAt: 'asc',
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.appointment.count({ where }),
    ]);

    return {
      appointments,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getById(id: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            brand: true,
          },
        },
        branch: {
          select: {
            id: true,
            name: true,
            address: true,
            phone: true,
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

    if (!appointment) {
      throw new AppError(404, 'APPOINTMENT_NOT_FOUND', 'Appointment not found');
    }

    return appointment;
  }

  async create(data: {
    tenantId: string;
    branchId: string;
    callId?: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    licensePlate?: string;
    carModel?: string;
    carYear?: number;
    scheduledAt: Date;
    serviceType?: string;
    notes?: string;
  }) {
    // Verify tenant and branch exist
    const [tenant, branch] = await Promise.all([
      prisma.tenant.findUnique({ where: { id: data.tenantId } }),
      prisma.branch.findUnique({ where: { id: data.branchId } }),
    ]);

    if (!tenant) {
      throw new AppError(404, 'TENANT_NOT_FOUND', 'Tenant not found');
    }

    if (!branch) {
      throw new AppError(404, 'BRANCH_NOT_FOUND', 'Branch not found');
    }

    const appointment = await prisma.appointment.create({
      data,
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            brand: true,
          },
        },
        branch: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return appointment;
  }

  async update(id: string, data: {
    scheduledAt?: Date;
    serviceType?: string;
    notes?: string;
    status?: AppointmentStatus;
  }) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new AppError(404, 'APPOINTMENT_NOT_FOUND', 'Appointment not found');
    }

    return prisma.appointment.update({
      where: { id },
      data,
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            brand: true,
          },
        },
        branch: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async cancel(id: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new AppError(404, 'APPOINTMENT_NOT_FOUND', 'Appointment not found');
    }

    return prisma.appointment.update({
      where: { id },
      data: {
        status: 'CANCELLED',
      },
    });
  }

  async delete(id: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new AppError(404, 'APPOINTMENT_NOT_FOUND', 'Appointment not found');
    }

    await prisma.appointment.delete({ where: { id } });
  }
}
