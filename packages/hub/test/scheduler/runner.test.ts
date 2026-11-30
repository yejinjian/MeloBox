import { afterEach, describe, expect, it } from "vitest";
import type { OpenAiCompatibleClient } from "../../src/models/openaiCompatible.js";
import { createSchedulerRunner } from "../../src/scheduler/runner.js";
import { SessionsStore } from "../../src/sessions/store.js";
import { createTestWorkspace } from "../helpers/workspace.js";

const mockLlm: OpenAiCompatibleClient = {
  async *streamChat() {
    yield "跑完了";
  },
  async completeChat() {
    throw new Error("本测试不应调用 completeChat");
  },
};

describe("scheduler runner", () => {
  afterEach(() => {
    SessionsStore.clear();
  });

  it("fires due reminder and injects session event", async () => {
    const { workspace } = createTestWorkspace();
    const session = SessionsStore.create({ agentId: "family-helper", mode: "agent" });
    const job = workspace.scheduler.createJob({
      type: "reminder",
      title: "测试闹钟",
      text: "叮铃铃",
      schedule: { kind: "once", at: new Date(Date.now() - 1000).toISOString() },
      sessionId: session.id,
      deleteOnSuccess: false,
    });

    workspace.scheduler.touchPresence({ clientId: "cli-a", ttsEnabled: true });
    const runner = createSchedulerRunner({
      scheduler: workspace.scheduler,
      workspace,
      llm: mockLlm,
      model: "mock",
      llmConfigured: false,
    });

    const fired = await runner.tick(new Date());
    expect(fired).toBe(1);
    expect(workspace.scheduler.getJob(job.id)?.status).toBe("completed");
    expect(SessionsStore.get(session.id)?.messages.some((m) => m.role === "event")).toBe(true);
    expect(workspace.scheduler.pullPending("cli-a").length).toBeGreaterThanOrEqual(1);
  });

  it("catch-up fires overdue daily at most once then aligns next run", async () => {
    const { workspace } = createTestWorkspace();
    const twoDaysAgo = new Date(Date.now() - 2 * 86_400_000);
    const job = workspace.scheduler.createJob({
      type: "reminder",
      title: "每日",
      text: "补一次",
      schedule: { kind: "daily", hour: 9, minute: 0 },
      deleteOnSuccess: false,
    });
    // 人为把 nextRunAt 拨到两天前，模拟长宕机
    const stale = workspace.scheduler.getJob(job.id)!;
    stale.nextRunAt = twoDaysAgo.toISOString();

    const runner = createSchedulerRunner({
      scheduler: workspace.scheduler,
      workspace,
      llm: mockLlm,
      model: "mock",
      llmConfigured: false,
    });

    const now = new Date();
    expect(await runner.tick(now)).toBe(1);
    const after = workspace.scheduler.getJob(job.id)!;
    expect(after.runCount).toBe(1);
    expect(Date.parse(after.nextRunAt)).toBeGreaterThan(now.getTime());

    // 同一时刻再 tick 不应连环补跑漏掉的天数
    expect(await runner.tick(now)).toBe(0);
  });
});
