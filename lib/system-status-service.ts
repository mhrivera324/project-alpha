import { Prisma } from "@/generated/prisma/client";
import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getRedisClient } from "@/lib/redis";
import {
  createServiceStatus,
  shouldRefreshDatabaseHeartbeat,
  type ServiceStatus,
  type SystemStatusSnapshot,
} from "@/lib/system-status";

const systemStatusRequestSchema = z.object({}).strict();
const postgresHeartbeatServiceName = "postgres-primary";
const postgresHeartbeatSummary =
  "Connectivity verified through the SystemStatus Prisma heartbeat.";

/**
 * The endpoint rejects unexpected inputs so operational routes do not become
 * permissive over time.
 */
export function validateSystemStatusRequest(request: NextRequest): void {
  const searchParameters = Object.fromEntries(request.nextUrl.searchParams.entries());
  systemStatusRequestSchema.parse(searchParameters);
}

/**
 * Small error normalization keeps infrastructure failures readable in the UI
 * without leaking stack traces to the browser.
 */
export function getErrorDetail(error: unknown, fallbackMessage: string): string {
  return error instanceof Error ? error.message : fallbackMessage;
}

/**
 * PostgreSQL verification uses Prisma exclusively so the project follows the
 * ORM-only rule and avoids direct SQL execution paths.
 */
export async function readPostgreSqlStatus(now: Date): Promise<ServiceStatus> {
  try {
    const existingHeartbeat = await prisma.systemStatus.findUnique({
      where: {
        serviceName: postgresHeartbeatServiceName,
      },
    });

    const heartbeatRecord =
      shouldRefreshDatabaseHeartbeat(existingHeartbeat?.lastCheckedAt ?? null, now)
        ? await prisma.systemStatus.upsert({
            create: {
              isReachable: true,
              lastCheckedAt: now,
              serviceName: postgresHeartbeatServiceName,
              summary: postgresHeartbeatSummary,
            },
            update: {
              isReachable: true,
              lastCheckedAt: now,
              summary: postgresHeartbeatSummary,
            },
            where: {
              serviceName: postgresHeartbeatServiceName,
            },
          })
        : existingHeartbeat;

    return createServiceStatus(
      "online",
      heartbeatRecord?.summary ?? postgresHeartbeatSummary,
      (heartbeatRecord?.lastCheckedAt ?? now).toISOString(),
    );
  } catch (error) {
    const offlineDetail = getErrorDetail(
      error,
      "PostgreSQL connectivity verification failed.",
    );

    if (
      error instanceof Prisma.PrismaClientKnownRequestError ||
      error instanceof Prisma.PrismaClientInitializationError
    ) {
      return createServiceStatus("offline", offlineDetail, now.toISOString());
    }

    return createServiceStatus("offline", offlineDetail, now.toISOString());
  }
}

/**
 * Redis verification uses a lightweight PING so the page can reflect cache and
 * session infrastructure readiness with minimal overhead.
 */
export async function readRedisStatus(now: Date): Promise<ServiceStatus> {
  try {
    const redisClient = await getRedisClient();
    const pingReply = await redisClient.ping();

    if (pingReply !== "PONG") {
      return createServiceStatus(
        "offline",
        `Redis returned an unexpected reply: ${pingReply}.`,
        now.toISOString(),
      );
    }

    return createServiceStatus(
      "online",
      "Redis responded successfully to the health-check ping.",
      now.toISOString(),
    );
  } catch (error) {
    return createServiceStatus(
      "offline",
      getErrorDetail(error, "Redis connectivity verification failed."),
      now.toISOString(),
    );
  }
}

/**
 * Snapshot generation centralizes infrastructure checks so the API route and
 * future server components always report the same operational truth.
 */
export async function getSystemStatusSnapshot(
  now = new Date(),
): Promise<SystemStatusSnapshot> {
  const [postgres, redis] = await Promise.all([
    readPostgreSqlStatus(now),
    readRedisStatus(now),
  ]);

  return {
    postgres,
    redis,
  };
}
