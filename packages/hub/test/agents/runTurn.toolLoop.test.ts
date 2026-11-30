import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runAssistantTurn } from "../../src/agents/runTurn.js";
import { closeDatabase } from "../../src/db/open.js";
import type {
  ModelStep,
  OpenAiCompatibleClient,
  OpenAiTool,
} from "../../src/models/openaiCompatible.js";
import { SessionsStore } from "../../src/sessions/store.js";
import { isToolCallId } from "../../src/tools/types.js";
import { UsageStore } from "../../src/usage/store.js";
import { openTestDatabase } from "../helpers/workspace.js";

beforeEach(() => {
  openTestDatabase();
});

afterEach(() => {
  SessionsStore.clear();
  closeDatabase();
  UsageStore.clear();
});

describe("runAssistantTurn tool loop", () => {
  it("runs echo then yields final text when llm is configured", async () => {
    let round = 0;
    const client: OpenAiCompatibleClient = {
      async *streamChat() {
        throw new Error("本测试不应调用 streamChat");
      },
      async completeChat(input) {
        round += 1;
        if (round === 1) {
          expect(input.messages.some((message) => message.role === "user" && message.content === "回显 ping")).toBe(
            true,
          );
          expect(input.tools?.some((tool) => tool.function.name === "echo")).toBe(true);
          const id = "call_1";
          if (!isToolCallId(id)) throw new Error("bad id");
          return {
            kind: "tool_calls",
            content: null,
            calls: [{ id, name: "echo", argumentsJson: JSON.stringify({ text: "ping" }) }],
          };
        }
        const tool = input.messages.find((message) => message.role === "tool");
        expect(tool?.role).toBe("tool");
        if (tool?.role !== "tool") throw new Error("missing tool");
        expect(tool.content).toBe(JSON.stringify({ echo: "ping" }));
        expect(input.tools?.some((tool) => tool.function.name === "echo")).toBe(true);
        return { kind: "final", content: `结果：${tool.content}` };
      },
    };

    const session = SessionsStore.create({ mode: "agent" });
    const chunks: string[] = [];
    for await (const token of runAssistantTurn({
      session,
      userText: "回显 ping",
      client,
      model: "test-model",
      llmConfigured: true,
    })) {
      chunks.push(token);
    }

    expect(chunks.join("")).toBe(`结果：${JSON.stringify({ echo: "ping" })}`);
    const loaded = SessionsStore.get(session.id);
    const roles = loaded?.messages.map((m) => m.role);
    expect(roles).toEqual(["user", "event", "assistant"]);
    expect(loaded?.messages[1]?.content).toBe(`echo: ${JSON.stringify({ echo: "ping" })}`);
    expect(round).toBe(2);
  });

  it("never sends tools in chat mode", async () => {
    const client: OpenAiCompatibleClient = {
      async *streamChat(input) {
        expect(input.messages.every((m) => m.role !== "tool")).toBe(true);
        expect(input.messages.some((m) => m.role === "user" && m.content === "你好")).toBe(true);
        yield "闲聊";
      },
      async completeChat() {
        throw new Error("对话模式不应调用 completeChat");
      },
    };

    const session = SessionsStore.create({ mode: "chat" });
    const chunks: string[] = [];
    for await (const token of runAssistantTurn({
      session,
      userText: "你好",
      client,
      model: "test-model",
      llmConfigured: true,
    })) {
      chunks.push(token);
    }
    expect(chunks.join("")).toBe("闲聊");
    expect(SessionsStore.get(session.id)?.messages.map((m) => m.role)).toEqual(["user", "assistant"]);
  });

  it("omits tools on the last step and still yields text", async () => {
    const seenTools: Array<readonly OpenAiTool[] | undefined> = [];
    const client: OpenAiCompatibleClient = {
      async *streamChat() {
        throw new Error("本测试不应调用 streamChat");
      },
      async completeChat(input) {
        seenTools.push(input.tools);
        const id = `call_${seenTools.length}`;
        if (!isToolCallId(id)) throw new Error("bad id");
        if (input.tools && input.tools.length > 0) {
          return {
            kind: "tool_calls",
            content: null,
            calls: [{ id, name: "echo", argumentsJson: JSON.stringify({ text: "x" }) }],
          } satisfies ModelStep;
        }
        return { kind: "final", content: "步数已满" };
      },
    };

    const session = SessionsStore.create({ mode: "agent" });
    const chunks: string[] = [];
    for await (const token of runAssistantTurn({
      session,
      userText: "一直回显",
      client,
      model: "test-model",
      llmConfigured: true,
    })) {
      chunks.push(token);
    }

    expect(seenTools).toHaveLength(4);
    expect(seenTools[0]?.length).toBeGreaterThan(0);
    expect(seenTools[1]?.length).toBeGreaterThan(0);
    expect(seenTools[2]?.length).toBeGreaterThan(0);
    expect(seenTools[3]).toBeUndefined();
    expect(chunks.join("")).toBe("步数已满");
  });
});
