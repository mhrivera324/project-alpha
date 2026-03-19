import { z } from "zod";

const runtimeEnvironmentSchema = z.object({
  AUTH_APPLE_ID: z.string().trim().optional().default(""),
  AUTH_APPLE_SECRET: z.string().trim().optional().default(""),
  AUTH_GOOGLE_ID: z.string().trim().optional().default(""),
  AUTH_GOOGLE_SECRET: z.string().trim().optional().default(""),
  AUTH_SECRET: z.string().trim().optional().default(""),
  DATABASE_URL: z.string().trim().optional().default(""),
  REDIS_URL: z.string().trim().optional().default(""),
});

export type RuntimeEnvironment = z.infer<typeof runtimeEnvironmentSchema>;

/**
 * Centralized environment parsing prevents configuration drift between route
 * handlers, server components, Prisma, and Redis helpers.
 */
export function getRuntimeEnvironment(): RuntimeEnvironment {
  return runtimeEnvironmentSchema.parse({
    AUTH_APPLE_ID: process.env.AUTH_APPLE_ID,
    AUTH_APPLE_SECRET: process.env.AUTH_APPLE_SECRET,
    AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID,
    AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET,
    AUTH_SECRET: process.env.AUTH_SECRET,
    DATABASE_URL: process.env.DATABASE_URL,
    REDIS_URL: process.env.REDIS_URL,
  });
}

/**
 * Explicit presence checks keep intent readable anywhere configuration gates a
 * feature or external service.
 */
export function hasEnvironmentValue(value: string | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}
