"use client";

import { useEffect, useState } from "react";
import { Activity, Database, Wifi } from "lucide-react";
import {
  buildUnavailableSystemStatusSnapshot,
  getIndicatorClasses,
  getStatusLabel,
  type SystemStatusSnapshot,
} from "@/lib/system-status";

interface SystemStatusBoardProps {
  readonly initialSystemStatusSnapshot: SystemStatusSnapshot;
}

/**
 * The board keeps operators informed with low-latency polling while preserving
 * graceful degradation when infrastructure is unavailable during local setup.
 */
export function SystemStatusBoard({
  initialSystemStatusSnapshot,
}: SystemStatusBoardProps) {
  const [systemStatusSnapshot, setSystemStatusSnapshot] = useState(
    initialSystemStatusSnapshot,
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    let isMounted = true;

    /**
     * Polling keeps the landing page honest about infrastructure readiness
     * without forcing the user to refresh the browser manually.
     */
    async function refreshSystemStatus() {
      setIsRefreshing(true);

      try {
        const response = await fetch("/api/system-status", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("The status endpoint returned a non-success response.");
        }

        const nextSystemStatusSnapshot =
          (await response.json()) as SystemStatusSnapshot;

        if (isMounted) {
          setSystemStatusSnapshot(nextSystemStatusSnapshot);
        }
      } catch (requestError) {
        if (isMounted) {
          const errorMessage =
            requestError instanceof Error
              ? requestError.message
              : "The status endpoint is currently unavailable.";

          setSystemStatusSnapshot(
            buildUnavailableSystemStatusSnapshot(errorMessage),
          );
        }
      } finally {
        if (isMounted) {
          setIsRefreshing(false);
        }
      }
    }

    void refreshSystemStatus();

    const pollingTimer = window.setInterval(() => {
      void refreshSystemStatus();
    }, 5000);

    return () => {
      isMounted = false;
      window.clearInterval(pollingTimer);
    };
  }, []);

  return (
    <div
      className="rounded-[1.75rem] border border-[var(--color-grid)] bg-[var(--color-panel)] p-5 text-white shadow-[0_24px_80px_rgba(16,36,47,0.22)]"
      id="system-status"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/60">
            Runtime Health
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
            Live Infrastructure Signals
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-xs uppercase tracking-[0.2em] text-white/70">
          <Activity className="h-4 w-4 text-[var(--color-accent)]" />
          {isRefreshing ? "Refreshing" : "Streaming"}
        </div>
      </div>

      <div className="mt-5 grid gap-4">
        <article className="rounded-3xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-white/10 p-3 text-[var(--color-accent)]">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">PostgreSQL 16</p>
                <p className="text-xs uppercase tracking-[0.2em] text-white/55">
                  SystemStatus heartbeat
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={getIndicatorClasses(systemStatusSnapshot.postgres.health)} />
              <span className="text-sm font-medium">
                {getStatusLabel(systemStatusSnapshot.postgres.health)}
              </span>
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-white/70">
            {systemStatusSnapshot.postgres.detail}
          </p>
          <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-white/45">
            Checked {new Date(systemStatusSnapshot.postgres.checkedAt).toLocaleTimeString()}
          </p>
        </article>

        <article className="rounded-3xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-white/10 p-3 text-[var(--color-accent)]">
                <Wifi className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">Redis</p>
                <p className="text-xs uppercase tracking-[0.2em] text-white/55">
                  Session-scale cache
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={getIndicatorClasses(systemStatusSnapshot.redis.health)} />
              <span className="text-sm font-medium">
                {getStatusLabel(systemStatusSnapshot.redis.health)}
              </span>
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-white/70">
            {systemStatusSnapshot.redis.detail}
          </p>
          <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-white/45">
            Checked {new Date(systemStatusSnapshot.redis.checkedAt).toLocaleTimeString()}
          </p>
        </article>
      </div>
    </div>
  );
}
