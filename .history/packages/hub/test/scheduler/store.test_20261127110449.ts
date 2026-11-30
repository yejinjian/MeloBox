import { describe, expect, it } from "vitest";
import { createSchedulerStore } from "../../src/scheduler/store.js";

describe("scheduler store", () => {
  it("creates reminder, queues delivery on fire path helpers", () => {
    const store = createSchedulerStore({ timeZone: "Asia/Shanghai", retryWindowMs: 60_000 });
    const job = store.createJob({
      type: "reminder",
      title: "开会",
      text: "该开会了",
      schedule: { kind: "once", at: new Date(Date.now() + 60_000).toISOString() },
    });
    expect(job.status).toBe("active");

    store.touchPresence({ clientId: "nas-1", ttsEnabled: true });
    const deliveries = store.enqueueDeliveries(job, job.text);
    expect(deliveries).toHaveLength(1);
    expect(deliveries[0]?.clientId).toBe("nas-1");

    const pending = store.pullPending("nas-1");
    expect(pending).toHaveLength(1);
    store.ackDelivery(pending[0]!.id, "nas-1");
    expect(store.listNotifications()[0]?.status).toBe("delivered");
  });

  it("queues *online orphan when no clients", () => {
    const store = createSchedulerStore({ retryWindowMs: 60_000 });
    const job = store.createJob({
      type: "reminder",
      title: "闹钟",
      text: "起床",
      schedule: { kind: "once", at: new Date(Date.now() + 1000).toISOString() },
    });
    const deliveries = store.enqueueDeliveries(job, job.text);
    expect(deliveries[0]?.clientId).toBe("*online");

    store.touchPresence({ clientId: "desktop-1", ttsEnabled: true });
    const pending = store.pullPending("desktop-1");
    expect(pending[0]?.clientId).toBe("desktop-1");
  });

  it("excludes tts-disabled clients from *online but honors explicit targets", () => {
    const store = createSchedulerStore({ retryWindowMs: 60_000 });
    store.touchPresence({ clientId: "muted", ttsEnabled: false });
    store.touchPresence({ clientId: "speaker", ttsEnabled: true });

    const broadcast = store.createJob({
      type: "reminder",
      title: "广播",
      text: "全家",
      schedule: { kind: "once", at: new Date(Date.now() + 1000).toISOString() },
    });
    const broadcastRows = store.enqueueDeliveries(broadcast, broadcast.text);
    expect(broadcastRows.map((d) => d.clientId)).toEqual(["speaker"]);

    const directed = store.createJob({
      type: "reminder",
      title: "点名",
      text: "只给你",
      schedule: { kind: "once", at: new Date(Date.now() + 1000).toISOString() },
      targets: ["muted"],
    });
    const directedRows = store.enqueueDeliveries(directed, directed.text);
    expect(directedRows.map((d) => d.clientId)).toEqual(["muted"]);
  });

  it("skips disabled jobs in dueJobs", () => {
    const store = createSchedulerStore({ timeZone: "Asia/Shanghai" });
    const job = store.createJob({
      type: "reminder",
      title: "关着",
      text: "x",
      schedule: { kind: "once", at: new Date(Date.now() - 1000).toISOString() },
      enabled: false,
    });
    expect(store.dueJobs()).toHaveLength(0);
    store.patchJob(job.id, { enabled: true });
    expect(store.dueJobs().map((j) => j.id)).toEqual([job.id]);
  });

  it("retries then fails; deleteOnSuccess removes job", () => {
    const store = createSchedulerStore({ timeZone: "Asia/Shanghai" });
    const retryJob = store.createJob({
      type: "reminder",
      title: "重试",
      text: "x",
      schedule: { kind: "once", at: new Date(Date.now() + 60_000).toISOString() },
      maxRetries: 1,
      retryIntervalSec: 5,
    });
    store.completeJobRun(retryJob.id, { ok: false, error: "boom" });
    const mid = store.getJob(retryJob.id)!;
    expect(mid.lastStatus).toBe("retrying");
    expect(mid.retryCount).toBe(1);
    store.completeJobRun(retryJob.id, { ok: false, error: "boom2" });
    expect(store.getJob(retryJob.id)?.status).toBe("failed");

    const once = store.createJob({
      type: "reminder",
      title: "删",
      text: "y",
      schedule: { kind: "once", at: new Date(Date.now() + 60_000).toISOString() },
      deleteOnSuccess: true,
    });
    store.completeJobRun(once.id, { ok: true, response: "ok" });
    expect(store.getJob(once.id)).toBeUndefined();
  });

  it("defaults deleteOnSuccess on once and keeps recurring jobs", () => {
    const store = createSchedulerStore({ timeZone: "Asia/Shanghai" });
    const once = store.createJob({
      type: "reminder",
      title: "一次",
      text: "x",
      schedule: { kind: "once", at: new Date(Date.now() + 60_000).toISOString() },
    });
    expect(once.deleteOnSuccess).toBe(true);
    store.completeJobRun(once.id, { ok: true, response: "ok" });
    expect(store.getJob(once.id)).toBeUndefined();

    const daily = store.createJob({
      type: "reminder",
      title: "每天",
      text: "y",
      schedule: { kind: "daily", hour: 9, minute: 0 },
    });
    expect(daily.deleteOnSuccess).toBe(false);
  });

  it("creates cron schedule and hard-deletes", () => {
    const store = createSchedulerStore({ timeZone: "Asia/Shanghai" });
    const job = store.createJob({
      type: "agent_run",
      title: "cron",
      text: "跑一下",
      schedule: { kind: "cron", expr: "0 9 * * 1-5" },
    });
    expect(job.schedule).toEqual({ kind: "cron", expr: "0 9 * * 1-5" });
    expect(Date.parse(job.nextRunAt)).toBeGreaterThan(Date.now());
    store.deleteJob(job.id);
    expect(store.getJob(job.id)).toBeUndefined();
  });
});
