import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import logger from './utils/logger';

// Import routes (will be created)
import authRoutes from './routes/auth.routes';
import tenantRoutes from './routes/tenant.routes';
import branchRoutes from './routes/branch.routes';
import callRoutes from './routes/call.routes';
import appointmentRoutes from './routes/appointment.routes';
import ticketRoutes from './routes/ticket.routes';
import carRoutes from './routes/car.routes';

const app: Application = express();

// ========================================
// SECURITY MIDDLEWARE
// ========================================

app.use(helmet());
app.use(
  cors({
    origin: env.cors.origin,
    credentials: true,
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max: env.rateLimit.maxRequests,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// ========================================
// GENERAL MIDDLEWARE
// ========================================

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// HTTP request logger
app.use(
  morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  })
);

// ========================================
// HEALTH CHECK
// ========================================

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: env.nodeEnv,
  });
});

// ========================================
// API ROUTES
// ========================================

const apiPrefix = env.apiPrefix;

app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/tenants`, tenantRoutes);
app.use(`${apiPrefix}/branches`, branchRoutes);
app.use(`${apiPrefix}/calls`, callRoutes);
app.use(`${apiPrefix}/appointments`, appointmentRoutes);
app.use(`${apiPrefix}/tickets`, ticketRoutes);
app.use(`${apiPrefix}/cars`, carRoutes);

// ========================================
// ERROR HANDLING
// ========================================

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
