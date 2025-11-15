import prisma from '../config/database';
import { AppError } from '../types';

export class CarService {
  async getAll(filters: { tenantId?: string; brand?: string; isAvailable?: boolean }) {
    const { tenantId, brand, isAvailable } = filters;

    const where: any = {};

    if (tenantId) where.tenantId = tenantId;
    if (brand) where.brand = brand;
    if (isAvailable !== undefined) where.isAvailable = isAvailable;

    const cars = await prisma.carOffer.findMany({
      where,
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            brand: true,
          },
        },
      },
      orderBy: [{ brand: 'asc' }, { model: 'asc' }],
    });

    return cars;
  }

  async getById(id: string) {
    const car = await prisma.carOffer.findUnique({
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

    if (!car) {
      throw new AppError(404, 'CAR_NOT_FOUND', 'Car offer not found');
    }

    return car;
  }

  async create(data: {
    tenantId: string;
    brand: string;
    model: string;
    variant?: string;
    year: number;
    price: number;
    currency?: string;
    stockCount?: number;
    isAvailable?: boolean;
    features?: any;
    imageUrl?: string;
  }) {
    // Verify tenant exists
    const tenant = await prisma.tenant.findUnique({
      where: { id: data.tenantId },
    });

    if (!tenant) {
      throw new AppError(404, 'TENANT_NOT_FOUND', 'Tenant not found');
    }

    const car = await prisma.carOffer.create({
      data: {
        ...data,
        currency: data.currency || 'TRY',
        stockCount: data.stockCount || 0,
        isAvailable: data.isAvailable !== undefined ? data.isAvailable : true,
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

    return car;
  }

  async update(
    id: string,
    data: {
      model?: string;
      variant?: string;
      year?: number;
      price?: number;
      stockCount?: number;
      isAvailable?: boolean;
      features?: any;
      imageUrl?: string;
    }
  ) {
    const car = await prisma.carOffer.findUnique({
      where: { id },
    });

    if (!car) {
      throw new AppError(404, 'CAR_NOT_FOUND', 'Car offer not found');
    }

    return prisma.carOffer.update({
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
      },
    });
  }

  async delete(id: string) {
    const car = await prisma.carOffer.findUnique({
      where: { id },
    });

    if (!car) {
      throw new AppError(404, 'CAR_NOT_FOUND', 'Car offer not found');
    }

    await prisma.carOffer.delete({ where: { id } });
  }

  async search(query: string, tenantId?: string) {
    const where: any = {
      OR: [
        { brand: { contains: query, mode: 'insensitive' } },
        { model: { contains: query, mode: 'insensitive' } },
        { variant: { contains: query, mode: 'insensitive' } },
      ],
    };

    if (tenantId) {
      where.tenantId = tenantId;
    }

    const cars = await prisma.carOffer.findMany({
      where,
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            brand: true,
          },
        },
      },
      take: 10,
    });

    return cars;
  }
}
