import { describe, expect, it } from "vitest";
import { computeNextRunAt } from "../../src/scheduler/nextRun.js";
import { zonedTimeToUtc } from "../../src/scheduler/zoned.js";

describe("computeNextRunAt", () => {
  it("keeps a once at with Z as that instant", () => {
    const at = "2030-01-02T03:04:05.000Z";
    expect(computeNextRunAt({ kind: "once", at }, "Asia/Shanghai")).toBe(
      new Date(at).toISOString(),
    );
  });

  it("keeps a once at with a numeric offset as that instant", () => {
    const at = "2030-06-02T09:00:00+08:00";
    expect(computeNextRunAt({ kind: "once", at }, "America/New_York")).toBe(
      new Date(at).toISOString(),
    );
  });

  it("treats a naive once at as hub wall time", () => {
    const at = "2030-06-02T09:00:00";
    const wall = { year: 2030, month: 6, day: 2, hour: 9, minute: 0 };
    expect(computeNextRunAt({ kind: "once", at }, "Asia/Shanghai")).toBe(
      zonedTimeToUtc(wall, "Asia/Shanghai").toISOString(),
    );
    expect(computeNextRunAt({ kind: "once", at }, "America/New_York")).toBe(
      zonedTimeToUtc(wall, "America/New_York").toISOString(),
    );
  });

  it("computes next daily after now", () => {
    const from = new Date("2030-06-01T00:00:00.000Z");
    const next = computeNextRunAt({ kind: "daily", hour: 9, minute: 30 }, "Asia/Shanghai", from);
    expect(Date.parse(next)).toBeGreaterThan(from.getTime());
  });

  it("computes next cron fire", () => {
    const from = new Date("2030-06-02T00:00:00.000Z"); // Monday
    const next = computeNextRunAt(
      { kind: "cron", expr: "0 9 * * 1-5" },
      "Asia/Shanghai",
      from,
    );
    expect(Date.parse(next)).toBeGreaterThan(from.getTime());
  });
});
