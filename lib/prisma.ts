import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { getRuntimeEnvironment, hasEnvironmentValue } from "@/lib/env";

declare global {
  var cachedPrismaClient: PrismaClient | undefined;
}

/**
 * The singleton avoids exhausting PostgreSQL connections during local
 * development where modules are frequently reloaded.
 */
function createPrismaClient(): PrismaClient {
  const runtimeEnvironment = getRuntimeEnvironment();

  if (!hasEnvironmentValue(runtimeEnvironment.DATABASE_URL)) {
    throw new Error(
      "DATABASE_URL is missing. Configure .env.local before using Prisma-backed features.",
    );
  }

  const postgresAdapter = new PrismaPg({
    connectionString: runtimeEnvironment.DATABASE_URL,
    max: 10,
  });

  return new PrismaClient({
    adapter: postgresAdapter,
    log:
      process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalThis.cachedPrismaClient ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.cachedPrismaClient = prisma;
}
