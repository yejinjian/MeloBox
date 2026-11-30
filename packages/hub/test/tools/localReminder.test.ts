import { afterEach, describe, expect, it, vi } from "vitest";
import { createSchedulerStore } from "../../src/scheduler/store.js";
import { zonedTimeToUtc } from "../../src/scheduler/zoned.js";
import { tryLocalReminderCreate } from "../../src/tools/localReminder.js";
import { createTestWorkspace } from "../helpers/workspace.js";

describe("tryLocalReminderCreate", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("creates once reminder from utterance", () => {
    const { workspace } = createTestWorkspace();
    const msg = tryLocalReminderCreate(workspace.scheduler, "5秒后提醒我开会");
    expect(msg).toContain("已创建 reminder");
    expect(workspace.scheduler.listJobs()).toHaveLength(1);
    const job = workspace.scheduler.listJobs()[0];
    expect(job?.text).toBe("开会");
    expect(job?.schedule.kind).toBe("once");
    expect(job?.deleteOnSuccess).toBe(true);
  });

  it("creates a hub-zoned once alarm for 明天早上9点", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-06-01T01:00:00.000Z"));
    const { workspace } = createTestWorkspace();
    expect(workspace.scheduler.timeZone).toBe("Asia/Shanghai");

    const msg = tryLocalReminderCreate(workspace.scheduler, "明天早上9点的闹钟");
    expect(msg).toContain("已创建 reminder");
    const jobs = workspace.scheduler.listJobs();
    expect(jobs).toHaveLength(1);
    const job = jobs[0]!;
    const expected = zonedTimeToUtc(
      { year: 2030, month: 6, day: 2, hour: 9, minute: 0 },
      "Asia/Shanghai",
    ).toISOString();
    expect(job.schedule).toEqual({ kind: "once", at: expected });
    expect(job.nextRunAt).toBe(expected);
    expect(job.title).toBe("闹钟");
    expect(job.deleteOnSuccess).toBe(true);

    workspace.scheduler.clear();
    tryLocalReminderCreate(workspace.scheduler, "设个明天早上9点的闹钟开会");
    const named = workspace.scheduler.listJobs()[0];
    expect(named?.title).toBe("开会");
    expect(named?.nextRunAt).toBe(expected);
  });

  it("uses the scheduler time zone for 后天晚上", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-06-01T16:00:00.000Z"));
    const store = createSchedulerStore({ timeZone: "America/New_York" });
    tryLocalReminderCreate(store, "后天晚上9点30分睡觉");
    const job = store.listJobs()[0];
    const expected = zonedTimeToUtc(
      { year: 2030, month: 6, day: 3, hour: 21, minute: 30 },
      "America/New_York",
    ).toISOString();
    expect(job?.nextRunAt).toBe(expected);
    expect(job?.title).toBe("睡觉");
  });
});
