import { z } from 'zod';

/**
 * Esquema principal de configuración.
 * Define todas las variables de entorno en un solo lugar con validación y defaults.
 */
export const ConfigSchema = z.object({
  // Application
  APP_PORT: z.coerce.number().int().positive().default(3000),
  APP_ENV: z.enum(['development', 'production', 'test']).default('development'),
  APP_NAME: z.string().default('MyApp'),
  APP_VERSION: z.string().default('1.0.0'),

  // Database
  DATABASE_HOST: z.string().default('localhost'),
  DATABASE_PORT: z.coerce.number().int().positive().default(5432),
  DATABASE_USERNAME: z.string().optional(),
  DATABASE_PASSWORD: z.string().optional(),
  DATABASE_NAME: z.string().optional(),
  DATABASE_SSL: z.coerce.boolean().default(false),
  DATABASE_SYNCHRONIZE: z.coerce.boolean().default(false),

  // JWT
  JWT_SECRET: z.string().default('123456'),
  JWT_EXPIRES_IN: z.enum(['1h', '12h', '24h']).default('12h'),
  JWT_REFRESH_SECRET: z.string().optional(),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  // Redis
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: z.string().optional(),
  REDIS_DB: z.coerce.number().int().min(0).default(0),

  // Email
  EMAIL_HOST: z.string().optional(),
  EMAIL_PORT: z.coerce.number().int().positive().optional(),
  EMAIL_SECURE: z.coerce.boolean().default(false),
  EMAIL_USER: z.string().optional(),
  EMAIL_PASS: z.string().optional(),
  EMAIL_FROM: z.string().optional(),

  // MongoDB
  MONGODB_URI: z.string().default('mongodb://localhost:27017/apptest'),
});

/**
 * Tipo inferido de todas las configuraciones.
 * Tiene autocompletado completo en todo el código.
 */
export type Config = z.infer<typeof ConfigSchema>;

/**
 * Tipo de las llaves de configuración para autocompletado.
 */
export type ConfigKey = keyof Config;
