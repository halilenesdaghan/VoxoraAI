import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import logger from '../utils/logger';
import { AppError } from '../types';
import { ResponseUtil } from '../utils/response';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  logger.error('Error occurred:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // AppError (our custom errors)
  if (err instanceof AppError) {
    ResponseUtil.error(res, err.code, err.message, err.statusCode);
    return;
  }

  // Zod validation errors
  if (err instanceof ZodError) {
    const errors = err.errors.map((e) => ({
      path: e.path.join('.'),
      message: e.message,
    }));
    ResponseUtil.badRequest(res, 'Validation failed', errors);
    return;
  }

  // Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        ResponseUtil.conflict(res, 'A record with this value already exists');
        return;
      case 'P2025':
        ResponseUtil.notFound(res, 'Record not found');
        return;
      case 'P2003':
        ResponseUtil.badRequest(res, 'Foreign key constraint failed');
        return;
      default:
        ResponseUtil.internalError(res, 'Database error occurred');
        return;
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    ResponseUtil.badRequest(res, 'Invalid data provided');
    return;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    ResponseUtil.unauthorized(res, 'Invalid token');
    return;
  }

  if (err.name === 'TokenExpiredError') {
    ResponseUtil.unauthorized(res, 'Token expired');
    return;
  }

  // Default error
  ResponseUtil.internalError(res, 'An unexpected error occurred');
};

export const notFoundHandler = (req: Request, res: Response): void => {
  ResponseUtil.notFound(res, `Route ${req.method} ${req.path} not found`);
};
