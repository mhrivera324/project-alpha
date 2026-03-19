import type { NextAuthOptions } from "next-auth";
import AppleProvider from "next-auth/providers/apple";
import GoogleProvider from "next-auth/providers/google";
import { getRuntimeEnvironment, hasEnvironmentValue } from "@/lib/env";
import { getRedisClient } from "@/lib/redis";

export interface AuthProviderAvailability {
  readonly apple: boolean;
  readonly google: boolean;
}

/**
 * Availability flags let the UI expose provider placeholders without guessing
 * whether the underlying credentials have already been supplied.
 */
export function getAuthProviderAvailability(): AuthProviderAvailability {
  const runtimeEnvironment = getRuntimeEnvironment();

  return {
    apple:
      hasEnvironmentValue(runtimeEnvironment.AUTH_APPLE_ID) &&
      hasEnvironmentValue(runtimeEnvironment.AUTH_APPLE_SECRET),
    google:
      hasEnvironmentValue(runtimeEnvironment.AUTH_GOOGLE_ID) &&
      hasEnvironmentValue(runtimeEnvironment.AUTH_GOOGLE_SECRET),
  };
}

/**
 * Providers are added conditionally so the application can boot cleanly before
 * OAuth credentials exist in local or production environments.
 */
export function buildAuthProviders(): NextAuthOptions["providers"] {
  const runtimeEnvironment = getRuntimeEnvironment();
  const providers: NextAuthOptions["providers"] = [];

  if (
    hasEnvironmentValue(runtimeEnvironment.AUTH_GOOGLE_ID) &&
    hasEnvironmentValue(runtimeEnvironment.AUTH_GOOGLE_SECRET)
  ) {
    providers.push(
      GoogleProvider({
        clientId: runtimeEnvironment.AUTH_GOOGLE_ID,
        clientSecret: runtimeEnvironment.AUTH_GOOGLE_SECRET,
      }),
    );
  }

  if (
    hasEnvironmentValue(runtimeEnvironment.AUTH_APPLE_ID) &&
    hasEnvironmentValue(runtimeEnvironment.AUTH_APPLE_SECRET)
  ) {
    providers.push(
      AppleProvider({
        clientId: runtimeEnvironment.AUTH_APPLE_ID,
        clientSecret: runtimeEnvironment.AUTH_APPLE_SECRET,
      }),
    );
  }

  return providers;
}

/**
 * The Auth.js configuration is centralized to keep provider selection and Redis
 * session-adjacent caching consistent across route handlers and future features.
 */
export function buildAuthOptions(): NextAuthOptions {
  const runtimeEnvironment = getRuntimeEnvironment();

  return {
    callbacks: {
      /**
       * Redis receives lightweight session activity metadata so the project has
       * an immediate path toward high-performance session observability.
       */
      async session({ session, token }) {
        if (
          hasEnvironmentValue(runtimeEnvironment.REDIS_URL) &&
          hasEnvironmentValue(token.sub)
        ) {
          try {
            const redisClient = await getRedisClient();

            await redisClient.set(
              `session:${token.sub}`,
              JSON.stringify({
                emailAddress: session.user?.email ?? null,
                refreshedAt: new Date().toISOString(),
              }),
              {
                EX: 60 * 60 * 24,
              },
            );
          } catch (sessionCacheError) {
            console.error("Redis session cache write failed.", sessionCacheError);
          }
        }

        return session;
      },
    },
    pages: {
      signIn: "/",
    },
    providers: buildAuthProviders(),
    secret: hasEnvironmentValue(runtimeEnvironment.AUTH_SECRET)
      ? runtimeEnvironment.AUTH_SECRET
      : undefined,
    session: {
      strategy: "jwt",
    },
  };
}
