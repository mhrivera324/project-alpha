export const SERVICE_HEALTH_VALUES = ["offline", "online"] as const;

export type ServiceHealth = (typeof SERVICE_HEALTH_VALUES)[number];

export interface ServiceStatus {
  readonly checkedAt: string;
  readonly detail: string;
  readonly health: ServiceHealth;
}

export interface SystemStatusSnapshot {
  readonly postgres: ServiceStatus;
  readonly redis: ServiceStatus;
}

/**
 * A shared status factory keeps response payloads consistent between server
 * logic, client polling, and tests.
 */
export function createServiceStatus(
  health: ServiceHealth,
  detail: string,
  checkedAt: string,
): ServiceStatus {
  return {
    checkedAt,
    detail,
    health,
  };
}

/**
 * The UI only needs two semantic tones, so a small helper keeps indicator
 * styling readable and easy to test.
 */
export function getIndicatorClasses(health: ServiceHealth): string {
  return [
    "inline-flex h-3.5 w-3.5 rounded-full border border-white/20 shadow-[0_0_18px_rgba(255,255,255,0.15)]",
    health === "online" ? "bg-emerald-400" : "bg-rose-400",
  ].join(" ");
}

/**
 * A human-readable label makes the live status cards understandable without
 * relying on color alone.
 */
export function getStatusLabel(health: ServiceHealth): string {
  return health === "online" ? "Green" : "Red";
}

/**
 * Graceful fallback snapshots keep the landing page useful even before local
 * infrastructure is fully provisioned.
 */
export function buildUnavailableSystemStatusSnapshot(
  detail: string,
): SystemStatusSnapshot {
  const checkedAt = new Date().toISOString();

  return {
    postgres: createServiceStatus("offline", detail, checkedAt),
    redis: createServiceStatus("offline", detail, checkedAt),
  };
}

/**
 * Heartbeat throttling prevents the dashboard from rewriting the same status row
 * on every poll while still proving database connectivity regularly.
 */
export function shouldRefreshDatabaseHeartbeat(
  lastCheckedAt: Date | null,
  now: Date,
  refreshWindowInMilliseconds = 60_000,
): boolean {
  if (!lastCheckedAt) {
    return true;
  }

  return now.getTime() - lastCheckedAt.getTime() >= refreshWindowInMilliseconds;
}
