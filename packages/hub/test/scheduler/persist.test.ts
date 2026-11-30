import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { OpenAiCompatibleClient } from "../../src/models/openaiCompatible.js";
import { createSchedulerRunner } from "../../src/scheduler/runner.js";
import {
  loadSchedulerSnapshot,
  schedulerFile,
} from "../../src/scheduler/persist.js";
import { createSchedulerStore } from "../../src/scheduler/store.js";
import { SessionsStore } from "../../src/sessions/store.js";
import { UsageStore } from "../../src/usage/store.js";
import { createTestWorkspace } from "../helpers/workspace.js";

const mockLlm: OpenAiCompatibleClient = {
  async *streamChat() {
    yield "ok";
  },
  async completeChat() {
    throw new Error("本测试不应调用 completeChat");
  },
};

function openStore(dataDir: string, retryWindowMs = 60_000) {
  return createSchedulerStore({
    dataDir,
    timeZone: "Asia/Shanghai",
    retryWindowMs,
  });
}

describe("scheduler persist", () => {
  afterEach(() => {
    SessionsStore.clear();
    UsageStore.clear();
  });

  it("reloads jobs, deliveries, and notifications without duplicating or restoring presence", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-scheduler-"));
    expect(existsSync(schedulerFile(dataDir))).toBe(false);

    const store = openStore(dataDir);
    const job = store.createJob({
      type: "reminder",
      title: "喝水",
      text: "该喝水了",
      schedule: { kind: "once", at: new Date(Date.now() + 60_000).toISOString() },
    });
    const dropped = store.createJob({
      type: "reminder",
      title: "取消",
      text: "不必了",
      schedule: { kind: "once", at: new Date(Date.now() + 120_000).toISOString() },
    });
    store.cancelJob(dropped.id);
    store.touchPresence({ clientId: "nas-1", ttsEnabled: true, profile: "desktop" });
    const [delivery] = store.enqueueDeliveries(job, job.text);
    store.ackDelivery(delivery!.id, "nas-1");
    expect(existsSync(`${schedulerFile(dataDir)}.tmp`)).toBe(false);

    const loaded = openStore(dataDir);
    const again = openStore(dataDir);
    expect(loaded.listJobs()).toEqual(again.listJobs());
    expect(loaded.listDeliveries()).toEqual(again.listDeliveries());
    expect(loaded.listNotifications()).toEqual(again.listNotifications());
    expect(loadSchedulerSnapshot(dataDir)).toEqual(loadSchedulerSnapshot(dataDir));
    expect(loaded.getJob(job.id)?.status).toBe("active");
    expect(loaded.getJob(dropped.id)?.status).toBe("cancelled");
    expect(loaded.listDeliveries()[0]?.status).toBe("delivered");
    expect(loaded.onlineClientIds()).toEqual([]);
    expect(loaded.listJobs()).toHaveLength(2);
  });

  it("keeps an expired delivery expired when pullPending runs twice", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-scheduler-expire-"));
    const store = openStore(dataDir, 1_000);
    const job = store.createJob({
      type: "reminder",
      title: "过期",
      text: "太晚了",
      schedule: { kind: "once", at: new Date(Date.now() + 60_000).toISOString() },
    });
    const firedAt = new Date("2020-01-01T00:00:00.000Z");
    store.enqueueDeliveries(job, job.text, firedAt);

    const later = Date.parse("2020-01-01T00:00:02.000Z");
    const restarted = openStore(dataDir, 1_000);
    restarted.pullPending("nas-1", later);
    const noteCount = restarted.listNotifications().length;
    restarted.pullPending("nas-1", later);
    expect(restarted.listNotifications()).toHaveLength(noteCount);

    const after = openStore(dataDir, 1_000);
    expect(after.listDeliveries()[0]?.status).toBe("expired");
    expect(after.listNotifications()).toHaveLength(noteCount);
    expect(after.listNotifications().some((n) => n.title === "投递超时")).toBe(true);
  });

  it("fires a due reminder after a new store loads the same directory", async () => {
    const { workspace } = createTestWorkspace();
    const job = workspace.scheduler.createJob({
      type: "reminder",
      title: "喝水",
      text: "该喝水了",
      schedule: { kind: "once", at: new Date(Date.now() - 1_000).toISOString() },
      deleteOnSuccess: false,
    });

    const restarted = createSchedulerStore({
      dataDir: workspace.dataDir,
      timeZone: workspace.scheduler.timeZone,
      retryWindowMs: workspace.scheduler.retryWindowMs,
    });
    expect(restarted.dueJobs().map((item) => item.id)).toContain(job.id);

    const runner = createSchedulerRunner({
      scheduler: restarted,
      workspace,
      llm: mockLlm,
      model: "mock",
      llmConfigured: false,
    });
    expect(await runner.tick(new Date())).toBe(1);
    expect(restarted.getJob(job.id)?.status).toBe("completed");

    const after = createSchedulerStore({
      dataDir: workspace.dataDir,
      timeZone: workspace.scheduler.timeZone,
      retryWindowMs: workspace.scheduler.retryWindowMs,
    });
    expect(after.getJob(job.id)?.status).toBe("completed");
    expect(after.listDeliveries().some((row) => row.jobId === job.id && row.text === "该喝水了")).toBe(
      true,
    );
  });

  it("keeps a failed agent run failed across reload", async () => {
    const { workspace } = createTestWorkspace();
    const job = workspace.scheduler.createJob({
      type: "agent_run",
      title: "跑一下",
      text: "做点事",
      schedule: { kind: "once", at: new Date(Date.now() - 1_000).toISOString() },
    });
    const boom: OpenAiCompatibleClient = {
      async *streamChat() {
        throw new Error("boom");
      },
      async completeChat() {
        throw new Error("boom");
      },
    };
    const runner = createSchedulerRunner({
      scheduler: workspace.scheduler,
      workspace,
      llm: boom,
      model: "mock",
      llmConfigured: true,
    });
    expect(await runner.tick(new Date())).toBe(1);
    expect(workspace.scheduler.getJob(job.id)?.status).toBe("failed");

    const restarted = createSchedulerStore({
      dataDir: workspace.dataDir,
      timeZone: workspace.scheduler.timeZone,
    });
    expect(restarted.getJob(job.id)?.status).toBe("failed");
  });

  it("leaves a corrupt scheduler file untouched", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-scheduler-bad-"));
    const file = schedulerFile(dataDir);
    writeFileSync(file, "{", "utf8");
    expect(() => openStore(dataDir)).toThrow(/无法读取/);
    expect(readFileSync(file, "utf8")).toBe("{");
  });
});
