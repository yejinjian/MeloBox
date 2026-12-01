import { describe, expect, it } from "vitest";
import {
  createOpenAiCompatibleClient,
  type ModelStep,
  type StreamStepEvent,
} from "../../src/models/openaiCompatible.js";

/** 把若干 SSE 对象串成真实 text/event-stream 响应体。 */
function sseBody(chunks: unknown[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
      }
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });
}

function clientWithChunks(chunks: unknown[], captured: Array<Record<string, unknown>> = []) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (_url: string, init?: RequestInit) => {
    captured.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
    return new Response(sseBody(chunks), {
      status: 200,
      headers: { "content-type": "text/event-stream" },
    });
  }) as typeof fetch;
  const client = createOpenAiCompatibleClient({
    getCredentials: () => ({ baseUrl: "http://fake.local/v1", apiKey: "test-key" }),
  });
  return { client, captured, restore: () => (globalThis.fetch = originalFetch) };
}

async function collect(
  stream: AsyncIterable<StreamStepEvent>,
): Promise<{ tokens: string[]; step: ModelStep }> {
  const tokens: string[] = [];
  let step: ModelStep | undefined;
  for await (const event of stream) {
    if (event.type === "token") tokens.push(event.token);
    else step = event.step;
  }
  if (!step) throw new Error("流式步骤缺少最终结果");
  return { tokens, step };
}

describe("streamStep", () => {
  it("streams text tokens and returns a final step", async () => {
    const { client, restore } = clientWithChunks([
      { choices: [{ delta: { content: "你" } }] },
      { choices: [{ delta: { content: "好" } }] },
      { choices: [{ delta: {}, finish_reason: "stop" }] },
    ]);
    try {
      const { tokens, step } = await collect(
        client.streamStep({ model: "m", messages: [{ role: "user", content: "hi" }] }),
      );
      expect(tokens).toEqual(["你", "好"]);
      expect(step).toEqual({ kind: "final", content: "你好" });
    } finally {
      restore();
    }
  });

  it("reassembles tool_calls whose arguments arrive in fragments", async () => {
    // 真供应商常见的形态：首片给 id+name，arguments 被切成多段
    const { client, restore } = clientWithChunks([
      {
        choices: [
          {
            delta: {
              tool_calls: [
                { index: 0, id: "call_abc", type: "function", function: { name: "wiki_search" } },
              ],
            },
          },
        ],
      },
      { choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: '{"q":' } }] } }] },
      { choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: '"冰箱"}' } }] } }] },
      { choices: [{ delta: {}, finish_reason: "tool_calls" }] },
    ]);
    try {
      const { step } = await collect(
        client.streamStep({
          model: "m",
          messages: [{ role: "user", content: "查笔记" }],
          tools: [
            {
              type: "function",
              function: { name: "wiki_search", description: "", parameters: {} },
            },
          ],
        }),
      );
      expect(step.kind).toBe("tool_calls");
      if (step.kind !== "tool_calls") throw new Error("expected tool_calls");
      expect(step.calls).toHaveLength(1);
      expect(step.calls[0]?.name).toBe("wiki_search");
      expect(JSON.parse(step.calls[0]!.argumentsJson)).toEqual({ q: "冰箱" });
    } finally {
      restore();
    }
  });

  it("keeps multiple parallel tool calls apart by index", async () => {
    const { client, restore } = clientWithChunks([
      {
        choices: [
          {
            delta: {
              tool_calls: [
                { index: 0, id: "call_a", function: { name: "wiki_list" } },
                { index: 1, id: "call_b", function: { name: "echo" } },
              ],
            },
          },
        ],
      },
      { choices: [{ delta: { tool_calls: [{ index: 1, function: { arguments: '{"text":"b"}' } }] } }] },
      { choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: "{}" } }] } }] },
    ]);
    try {
      const { step } = await collect(
        client.streamStep({ model: "m", messages: [{ role: "user", content: "x" }] }),
      );
      if (step.kind !== "tool_calls") throw new Error("expected tool_calls");
      expect(step.calls.map((call) => call.name)).toEqual(["wiki_list", "echo"]);
      expect(step.calls[1]?.argumentsJson).toBe('{"text":"b"}');
    } finally {
      restore();
    }
  });

  it("keeps the preface text alongside tool calls", async () => {
    const { client, restore } = clientWithChunks([
      { choices: [{ delta: { content: "我先查一下" } }] },
      {
        choices: [
          {
            delta: {
              tool_calls: [
                { index: 0, id: "call_1", function: { name: "wiki_list", arguments: "{}" } },
              ],
            },
          },
        ],
      },
    ]);
    try {
      const { tokens, step } = await collect(
        client.streamStep({ model: "m", messages: [{ role: "user", content: "x" }] }),
      );
      expect(tokens.join("")).toBe("我先查一下");
      if (step.kind !== "tool_calls") throw new Error("expected tool_calls");
      expect(step.content).toBe("我先查一下");
    } finally {
      restore();
    }
  });

  it("defaults empty tool arguments to an object instead of crashing", async () => {
    const { client, restore } = clientWithChunks([
      {
        choices: [
          {
            delta: {
              tool_calls: [{ index: 0, id: "call_1", function: { name: "wiki_list" } }],
            },
          },
        ],
      },
    ]);
    try {
      const { step } = await collect(
        client.streamStep({ model: "m", messages: [{ role: "user", content: "x" }] }),
      );
      if (step.kind !== "tool_calls") throw new Error("expected tool_calls");
      expect(step.calls[0]?.argumentsJson).toBe("{}");
    } finally {
      restore();
    }
  });

  it("skips malformed SSE lines without dropping the rest of the stream", async () => {
    const originalFetch = globalThis.fetch;
    const encoder = new TextEncoder();
    globalThis.fetch = (async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(encoder.encode('data: {"choices":[{"delta":{"content":"好"}}]}\n\n'));
            controller.enqueue(encoder.encode("data: { broken json\n\n"));
            controller.enqueue(encoder.encode('data: {"choices":[{"delta":{"content":"的"}}]}\n\n'));
            controller.close();
          },
        }),
        { status: 200 },
      )) as typeof fetch;
    const client = createOpenAiCompatibleClient({
      getCredentials: () => ({ baseUrl: "http://fake.local/v1", apiKey: "k" }),
    });
    try {
      const { tokens, step } = await collect(
        client.streamStep({ model: "m", messages: [{ role: "user", content: "x" }] }),
      );
      expect(tokens).toEqual(["好", "的"]);
      expect(step).toEqual({ kind: "final", content: "好的" });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("sends stream:true and the tool schema to the provider", async () => {
    const captured: Array<Record<string, unknown>> = [];
    const { client, restore } = clientWithChunks(
      [{ choices: [{ delta: { content: "ok" } }] }],
      captured,
    );
    try {
      await collect(
        client.streamStep({
          model: "m",
          messages: [{ role: "user", content: "x" }],
          tools: [
            { type: "function", function: { name: "echo", description: "d", parameters: {} } },
          ],
        }),
      );
      expect(captured[0]?.stream).toBe(true);
      const tools = captured[0]?.tools as Array<{ function: { name: string } }> | undefined;
      expect(tools?.[0]?.function.name).toBe("echo");
    } finally {
      restore();
    }
  });

  it("raises a readable error on provider failure", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response("bad key", { status: 401 })) as typeof fetch;
    const client = createOpenAiCompatibleClient({
      getCredentials: () => ({ baseUrl: "http://fake.local/v1", apiKey: "k" }),
    });
    try {
      await expect(
        collect(client.streamStep({ model: "m", messages: [{ role: "user", content: "x" }] })),
      ).rejects.toThrow("401");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
