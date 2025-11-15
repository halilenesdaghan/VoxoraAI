import prisma from '../config/database';
import { AppError } from '../types';

export class TenantService {
  async getAll() {
    return prisma.tenant.findMany({
      include: {
        _count: {
          select: {
            branches: true,
            users: true,
            calls: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getById(id: string) {
    const tenant = await prisma.tenant.findUnique({
      where: { id },
      include: {
        branches: true,
        _count: {
          select: {
            users: true,
            calls: true,
            appointments: true,
            tickets: true,
          },
        },
      },
    });

    if (!tenant) {
      throw new AppError(404, 'TENANT_NOT_FOUND', 'Tenant not found');
    }

    return tenant;
  }

  async create(data: { name: string; slug: string; brand: string }) {
    const existing = await prisma.tenant.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      throw new AppError(409, 'TENANT_EXISTS', 'A tenant with this slug already exists');
    }

    return prisma.tenant.create({
      data,
    });
  }

  async update(id: string, data: { name?: string; brand?: string; isActive?: boolean }) {
    const tenant = await prisma.tenant.findUnique({ where: { id } });

    if (!tenant) {
      throw new AppError(404, 'TENANT_NOT_FOUND', 'Tenant not found');
    }

    return prisma.tenant.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    const tenant = await prisma.tenant.findUnique({ where: { id } });

    if (!tenant) {
      throw new AppError(404, 'TENANT_NOT_FOUND', 'Tenant not found');
    }

    await prisma.tenant.delete({ where: { id } });
  }
}
