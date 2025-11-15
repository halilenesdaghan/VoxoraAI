import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3000'),
  API_PREFIX: z.string().default('/api/v1'),

  DATABASE_URL: z.string(),

  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string().default('7d'),

  ELEVENLABS_API_KEY: z.string().optional(),
  ELEVENLABS_API_URL: z.string().default('https://api.elevenlabs.io/v1'),

  LOG_LEVEL: z.string().default('info'),

  CORS_ORIGIN: z.string().default('*'),

  RATE_LIMIT_WINDOW_MS: z.string().default('900000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().default('100'),

  MAX_MISUNDERSTANDING_COUNT: z.string().default('3'),
  TRANSCRIPT_RETENTION_DAYS: z.string().default('30'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(JSON.stringify(parsed.error.format(), null, 2));
  process.exit(1);
}

export const env = {
  nodeEnv: parsed.data.NODE_ENV,
  port: parseInt(parsed.data.PORT, 10),
  apiPrefix: parsed.data.API_PREFIX,

  database: {
    url: parsed.data.DATABASE_URL,
  },

  jwt: {
    secret: parsed.data.JWT_SECRET,
    expiresIn: parsed.data.JWT_EXPIRES_IN,
  },

  elevenlabs: {
    apiKey: parsed.data.ELEVENLABS_API_KEY,
    apiUrl: parsed.data.ELEVENLABS_API_URL,
  },

  log: {
    level: parsed.data.LOG_LEVEL,
  },

  cors: {
    origin: parsed.data.CORS_ORIGIN,
  },

  rateLimit: {
    windowMs: parseInt(parsed.data.RATE_LIMIT_WINDOW_MS, 10),
    maxRequests: parseInt(parsed.data.RATE_LIMIT_MAX_REQUESTS, 10),
  },

  call: {
    maxMisunderstandingCount: parseInt(parsed.data.MAX_MISUNDERSTANDING_COUNT, 10),
    transcriptRetentionDays: parseInt(parsed.data.TRANSCRIPT_RETENTION_DAYS, 10),
  },
};

export default env;
