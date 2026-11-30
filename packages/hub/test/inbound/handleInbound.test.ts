import { afterEach, describe, expect, it } from "vitest";
import { AgentsStore } from "../../src/agents/store.js";
import { streamInboundTurn } from "../../src/inbound/handleInbound.js";
import type { OpenAiCompatibleClient } from "../../src/models/openaiCompatible.js";
import { SessionsStore } from "../../src/sessions/store.js";
import { UsageStore } from "../../src/usage/store.js";
import { createTestWorkspace } from "../helpers/workspace.js";

const mockLlm: OpenAiCompatibleClient = {
  async *streamChat() {
    yield "好的";
  },
  async completeChat() {
    throw new Error("本测试不应调用 completeChat");
  },
};

describe("streamInboundTurn", () => {
  afterEach(() => {
    SessionsStore.clear();
    UsageStore.clear();
    AgentsStore.reset();
  });

  it("routes, resumes same agent session, and records usage", async () => {
    const { config, workspace } = createTestWorkspace();
    const deps = { llm: mockLlm, config, workspace };
    const events1: string[] = [];
    for await (const ev of streamInboundTurn({ content: "记一下拿快递" }, deps)) {
      events1.push(ev.type);
    }
    expect(events1[0]).toBe("meta");

    const first = SessionsStore.list()[0];
    expect(first?.agentId).toBe("family-notes");

    for await (const _ of streamInboundTurn({ content: "再记一下牛奶" }, deps)) {
      // second turn：仍命中笔记关键词 → resume 同一会话
    }

    expect(SessionsStore.list()).toHaveLength(1);
    expect(SessionsStore.get(first!.id)?.messages.length).toBeGreaterThanOrEqual(4);
    expect(UsageStore.summary().calls).toBe(2);
  });
});
