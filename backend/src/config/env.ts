import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),

  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  FRONTEND_URL: z.string().url().default('http://localhost:3000'),

  ALPHA_VANTAGE_API_KEY: z.string().min(1),
});

export const env = envSchema.parse(process.env);