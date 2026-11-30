import { afterEach, describe, expect, it } from "vitest";
import type { OpenAiCompatibleClient } from "../../src/models/openaiCompatible.js";
import { createSchedulerRunner } from "../../src/scheduler/runner.js";
import { SessionsStore } from "../../src/sessions/store.js";
import { createTestWorkspace } from "../helpers/workspace.js";

const mockLlm: OpenAiCompatibleClient = {
  async *streamChat() {
    yield "ok";
  },
  async completeChat() {
    throw new Error("本测试不应调用 completeChat");
  },
};

/**
 * 闹钟闭环：到点投递 → 离线通知 → 上线回灌认领 → ack。
 */
describe("alarm e2e", () => {
  afterEach(() => {
    SessionsStore.clear();
  });

  it("offline notify then SSE claim and session inject", async () => {
    const { workspace } = createTestWorkspace();
    const session = SessionsStore.create({
      agentId: "family-helper",
      mode: "agent",
      title: "闹钟会话",
    });

    const job = workspace.scheduler.createJob({
      type: "reminder",
      title: "开会",
      text: "会议室 A",
      schedule: { kind: "once", at: new Date(Date.now() - 2000).toISOString() },
      sessionId: session.id,
      deleteOnSuccess: false,
      injectToSession: true,
    });

    const runner = createSchedulerRunner({
      scheduler: workspace.scheduler,
      workspace,
      llm: mockLlm,
      model: "mock",
      llmConfigured: false,
    });

    // 1) 到点且无在线听筒 → 离线通知 + orphan 投递
    expect(await runner.tick(new Date())).toBe(1);
    expect(workspace.scheduler.getJob(job.id)?.status).toBe("completed");

    const offlineNotes = workspace.scheduler.listNotifications();
    expect(offlineNotes.some((n) => n.body.includes("无在线听筒"))).toBe(true);

    const sessionAfter = SessionsStore.get(session.id);
    expect(
      sessionAfter?.messages.some(
        (m) => m.role === "event" && m.content.includes("【reminder】到点"),
      ),
    ).toBe(true);

    // 2) 听筒 SSE 上线 → 认领 *online orphan
    workspace.scheduler.touchPresence({
      clientId: "nas-living-room",
      ttsEnabled: true,
      profile: "nas",
    });
    const pending = workspace.scheduler.pullPending("nas-living-room");
    expect(pending.length).toBeGreaterThanOrEqual(1);
    expect(pending[0]?.text).toBe("会议室 A");
    expect(pending[0]?.clientId).toBe("nas-living-room");

    // 3) ack → 通知中心标记已投递
    const acked = workspace.scheduler.ackDelivery(pending[0]!.id, "nas-living-room");
    expect(acked?.status).toBe("delivered");
    expect(
      workspace.scheduler
        .listNotifications()
        .some((n) => n.status === "delivered" && n.body.includes("nas-living-room")),
    ).toBe(true);
  });

  it("online client gets delivery immediately on fire", async () => {
    const { workspace } = createTestWorkspace();
    workspace.scheduler.touchPresence({ clientId: "desk-1", ttsEnabled: true });

    const job = workspace.scheduler.createJob({
      type: "reminder",
      title: "喝水",
      text: "起来走走",
      schedule: { kind: "once", at: new Date(Date.now() - 500).toISOString() },
    });

    const runner = createSchedulerRunner({
      scheduler: workspace.scheduler,
      workspace,
      llm: mockLlm,
      model: "mock",
      llmConfigured: false,
    });
    await runner.tick(new Date());

    const pending = workspace.scheduler.pullPending("desk-1");
    expect(pending.some((d) => d.jobId === job.id && d.text === "起来走走")).toBe(true);
    expect(
      workspace.scheduler.listNotifications().some((n) => n.body.includes("已投递至")),
    ).toBe(true);
  });
});
