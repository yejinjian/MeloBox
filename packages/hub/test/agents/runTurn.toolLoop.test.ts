import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runAssistantTurn } from "../../src/agents/runTurn.js";
import { closeDatabase } from "../../src/db/open.js";
import type {
  ModelStep,
  OpenAiCompatibleClient,
  OpenAiTool,
  StreamStepEvent,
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

/** 构造只实现了 streamStep 的客户端：流式是 Agent 模式的唯一路径。 */
function streamClient(
  steps: (input: {
    messages: Parameters<OpenAiCompatibleClient["completeChat"]>[0]["messages"];
    tools?: readonly OpenAiTool[];
  }) => StreamStepEvent[],
): OpenAiCompatibleClient {
  let round = 0;
  return {
    async *streamChat() {
      throw new Error("Agent 模式不应调用 streamChat");
    },
    async completeChat() {
      throw new Error("Agent 模式不应调用 completeChat");
    },
    async *streamStep(input) {
      round += 1;
      for (const event of steps(input)) yield event;
      expect(round).toBeGreaterThan(0);
    },
  };
}

function tokenEvent(token: string): StreamStepEvent {
  return { type: "token", token };
}

function stepEvent(step: ModelStep): StreamStepEvent {
  return { type: "step", step };
}

describe("runAssistantTurn streaming tool loop", () => {
  it("streams the preface, runs the tool, then streams the final answer", async () => {
    const client = streamClient((input) => {
      const toolRow = input.messages.find((message) => message.role === "tool");
      if (!toolRow) {
        return [
          tokenEvent("我先"),
          tokenEvent("查一下"),
          stepEvent({
            kind: "tool_calls",
            content: "我先查一下",
            calls: [
              {
                id: "call_1" as never,
                name: "echo",
                argumentsJson: JSON.stringify({ text: "ping" }),
              },
            ],
          }),
        ];
      }
      if (toolRow.role !== "tool") throw new Error("missing tool row");
      expect(toolRow.content).toBe(JSON.stringify({ echo: "ping" }));
      return [tokenEvent("查到"), tokenEvent("了"), stepEvent({ kind: "final", content: "查到了" })];
    });

    const session = SessionsStore.create({ mode: "agent" });
    const tokens: string[] = [];
    const tools: string[] = [];
    for await (const event of runAssistantTurn({
      session,
      userText: "回显 ping",
      client,
      model: "test-model",
      llmConfigured: true,
    })) {
      if (event.type === "token") tokens.push(event.token);
      else tools.push(event.name);
    }

    // 工具轮的文字必须逐字流出，而不是等整段生成完才一次性给
    expect(tokens).toEqual(["我先", "查一下", "查到", "了"]);
    expect(tools).toEqual(["echo"]);

    const loaded = SessionsStore.get(session.id);
    expect(loaded?.messages.map((m) => m.role)).toEqual(["user", "event", "assistant"]);
    expect(loaded?.messages[2]?.content).toBe("我先查一下查到了");
  });

  it("emits the tool event between the two text segments", async () => {
    const client = streamClient((input) => {
      const hasToolRow = input.messages.some((message) => message.role === "tool");
      if (hasToolRow) {
        return [tokenEvent("好"), stepEvent({ kind: "final", content: "好" })];
      }
      return [
        tokenEvent("查"),
        stepEvent({
          kind: "tool_calls",
          content: "查",
          calls: [
            { id: "call_1" as never, name: "echo", argumentsJson: JSON.stringify({ text: "a" }) },
          ],
        }),
      ];
    });

    const session = SessionsStore.create({ mode: "agent" });
    const order: string[] = [];
    for await (const event of runAssistantTurn({
      session,
      userText: "查",
      client,
      model: "m",
      llmConfigured: true,
    })) {
      order.push(event.type === "token" ? `token:${event.token}` : `tool:${event.name}`);
    }

    expect(order).toEqual(["token:查", "tool:echo", "token:好"]);
  });

  it("omits tools on the last step and still streams text", async () => {
    const seenTools: Array<readonly OpenAiTool[] | undefined> = [];
    const client = streamClient((input) => {
      seenTools.push(input.tools);
      if (input.tools && input.tools.length > 0) {
        const id = `call_${seenTools.length}`;
        if (!isToolCallId(id)) throw new Error("bad id");
        return [
          stepEvent({
            kind: "tool_calls",
            content: null,
            calls: [{ id, name: "echo", argumentsJson: JSON.stringify({ text: "x" }) }],
          }),
        ];
      }
      return [tokenEvent("步数已满"), stepEvent({ kind: "final", content: "步数已满" })];
    });

    const session = SessionsStore.create({ mode: "agent" });
    const tokens: string[] = [];
    for await (const event of runAssistantTurn({
      session,
      userText: "一直回显",
      client,
      model: "m",
      llmConfigured: true,
    })) {
      if (event.type === "token") tokens.push(event.token);
    }

    expect(seenTools).toHaveLength(4);
    expect(seenTools[0]?.length).toBeGreaterThan(0);
    expect(seenTools[3]).toBeUndefined();
    expect(tokens.join("")).toBe("步数已满");
  });

  it("never sends tools in chat mode and still streams", async () => {
    let sawTools: readonly OpenAiTool[] | undefined = [];
    const client: OpenAiCompatibleClient = {
      async *streamChat(input) {
        expect(input.messages.every((m) => m.role !== "tool")).toBe(true);
        yield "闲聊";
      },
      async completeChat() {
        throw new Error("对话模式不应调用 completeChat");
      },
      async *streamStep() {
        throw new Error("对话模式不应调用 streamStep");
      },
    };
    sawTools = undefined;

    const session = SessionsStore.create({ mode: "chat" });
    const tokens: string[] = [];
    for await (const event of runAssistantTurn({
      session,
      userText: "你好",
      client,
      model: "m",
      llmConfigured: true,
    })) {
      if (event.type === "token") tokens.push(event.token);
    }
    expect(tokens.join("")).toBe("闲聊");
    expect(sawTools).toBeUndefined();
    expect(SessionsStore.get(session.id)?.messages.map((m) => m.role)).toEqual(["user", "assistant"]);
  });

  it("keeps partial text in the session when the model fails mid-turn", async () => {
    const client: OpenAiCompatibleClient = {
      async *streamChat() {
        throw new Error("不应调用");
      },
      async completeChat() {
        throw new Error("不应调用");
      },
      async *streamStep() {
        yield tokenEvent("已经写出的");
        throw new Error("LLM 请求失败 (500)");
      },
    };

    const session = SessionsStore.create({ mode: "agent" });
    const tokens: string[] = [];
    await expect(async () => {
      for await (const event of runAssistantTurn({
        session,
        userText: "hi",
        client,
        model: "m",
        llmConfigured: true,
      })) {
        if (event.type === "token") tokens.push(event.token);
      }
    }).rejects.toThrow("500");

    // 报错前已经流给用户的文字不能凭空消失
    expect(tokens.join("")).toBe("已经写出的");
    const loaded = SessionsStore.get(session.id);
    expect(loaded?.messages.at(-1)?.role).toBe("assistant");
    expect(loaded?.messages.at(-1)?.content).toBe("已经写出的");
  });
});
