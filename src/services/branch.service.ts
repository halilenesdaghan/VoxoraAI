import prisma from '../config/database';
import { AppError, BusinessHours } from '../types';

export class BranchService {
  async getAll(tenantId?: string) {
    return prisma.branch.findMany({
      where: tenantId ? { tenantId } : undefined,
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
            appointments: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getById(id: string) {
    const branch = await prisma.branch.findUnique({
      where: { id },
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

    if (!branch) {
      throw new AppError(404, 'BRANCH_NOT_FOUND', 'Branch not found');
    }

    return branch;
  }

  async create(data: {
    tenantId: string;
    name: string;
    address?: string;
    phone?: string;
    email?: string;
    businessHours?: BusinessHours;
    greetingText?: string;
  }) {
    // Verify tenant exists
    const tenant = await prisma.tenant.findUnique({
      where: { id: data.tenantId },
    });

    if (!tenant) {
      throw new AppError(404, 'TENANT_NOT_FOUND', 'Tenant not found');
    }

    return prisma.branch.create({
      data: {
        ...data,
        businessHours: data.businessHours as any,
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
  }

  async update(
    id: string,
    data: {
      name?: string;
      address?: string;
      phone?: string;
      email?: string;
      businessHours?: BusinessHours;
      greetingText?: string;
      isActive?: boolean;
    }
  ) {
    const branch = await prisma.branch.findUnique({ where: { id } });

    if (!branch) {
      throw new AppError(404, 'BRANCH_NOT_FOUND', 'Branch not found');
    }

    return prisma.branch.update({
      where: { id },
      data: {
        ...data,
        businessHours: data.businessHours as any,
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
  }

  async delete(id: string) {
    const branch = await prisma.branch.findUnique({ where: { id } });

    if (!branch) {
      throw new AppError(404, 'BRANCH_NOT_FOUND', 'Branch not found');
    }

    await prisma.branch.delete({ where: { id } });
  }
}
