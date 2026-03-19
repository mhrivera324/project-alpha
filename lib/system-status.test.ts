import { describe, expect, it } from "vitest";
import {
  buildUnavailableSystemStatusSnapshot,
  getStatusLabel,
  shouldRefreshDatabaseHeartbeat,
} from "@/lib/system-status";

describe("system-status helpers", () => {
  it("returns a green label for healthy services", () => {
    expect(getStatusLabel("online")).toBe("Green");
  });

  it("returns a red label for unhealthy services", () => {
    expect(getStatusLabel("offline")).toBe("Red");
  });

  it("refreshes the database heartbeat when no previous heartbeat exists", () => {
    expect(shouldRefreshDatabaseHeartbeat(null, new Date("2026-03-19T00:00:00.000Z"))).toBe(
      true,
    );
  });

  it("keeps the existing heartbeat when the refresh window has not elapsed", () => {
    expect(
      shouldRefreshDatabaseHeartbeat(
        new Date("2026-03-19T00:00:30.000Z"),
        new Date("2026-03-19T00:00:59.000Z"),
      ),
    ).toBe(false);
  });

  it("creates an offline fallback snapshot for both services", () => {
    const unavailableSystemStatusSnapshot =
      buildUnavailableSystemStatusSnapshot("Status endpoint unavailable.");

    expect(unavailableSystemStatusSnapshot.postgres.health).toBe("offline");
    expect(unavailableSystemStatusSnapshot.redis.health).toBe("offline");
  });
});
