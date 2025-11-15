import prisma from '../config/database';
import { AppError } from '../types';
import { BcryptUtil } from '../utils/bcrypt';
import { JWTUtil } from '../utils/jwt';

export class AuthService {
  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            brand: true,
            isActive: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    if (!user.isActive) {
      throw new AppError(403, 'ACCOUNT_DISABLED', 'Your account has been disabled');
    }

    if (!user.tenant.isActive) {
      throw new AppError(403, 'TENANT_DISABLED', 'Your organization has been disabled');
    }

    const isPasswordValid = await BcryptUtil.compare(password, user.password);

    if (!isPasswordValid) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    const token = JWTUtil.sign({
      userId: user.id,
      tenantId: user.tenantId,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        tenant: user.tenant,
      },
    };
  }

  async createUser(data: {
    tenantId: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: 'ADMIN' | 'OPERATOR' | 'VIEWER';
  }) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new AppError(409, 'USER_EXISTS', 'A user with this email already exists');
    }

    const hashedPassword = await BcryptUtil.hash(data.password);

    const user = await prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
      },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            brand: true,
          },
        },
      },
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      tenant: user.tenant,
    };
  }
}
