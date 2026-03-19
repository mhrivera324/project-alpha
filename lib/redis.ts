import { createClient } from "redis";
import { getRuntimeEnvironment, hasEnvironmentValue } from "@/lib/env";

type RedisConnectionClient = ReturnType<typeof createClient>;

declare global {
  var cachedRedisClientPromise: Promise<RedisConnectionClient> | undefined;
}

/**
 * A shared Redis client keeps session-scale features responsive while avoiding
 * duplicate connection storms in development.
 */
export async function getRedisClient(): Promise<RedisConnectionClient> {
  const runtimeEnvironment = getRuntimeEnvironment();

  if (!hasEnvironmentValue(runtimeEnvironment.REDIS_URL)) {
    throw new Error(
      "REDIS_URL is missing. Configure .env.local before using Redis-backed features.",
    );
  }

  if (!globalThis.cachedRedisClientPromise) {
    const redisClient = createClient({
      socket: {
        reconnectStrategy: false,
      },
      url: runtimeEnvironment.REDIS_URL,
    });

    redisClient.on("error", (connectionError) => {
      console.error("Redis connection error.", connectionError);
    });

    globalThis.cachedRedisClientPromise = redisClient
      .connect()
      .then(() => redisClient);
  }

  return globalThis.cachedRedisClientPromise;
}
