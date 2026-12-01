import {
  isToolCallId,
  type ToolCall,
  type ToolCallId,
  type ToolParameters,
} from "../tools/types.js";

export type LlmMessage =
  | { role: "system"; content: string }
  | { role: "user"; content: string }
  | { role: "assistant"; content: string }
  | {
      role: "assistant";
      content: string | null;
      toolCalls: [ToolCall, ...ToolCall[]];
    }
  | {
      role: "tool";
      toolCallId: ToolCallId;
      name: string;
      content: string;
    };

export type ModelStep =
  | { kind: "final"; content: string }
  | {
      kind: "tool_calls";
      content: string | null;
      calls: [ToolCall, ...ToolCall[]];
    };

export type OpenAiTool = {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: ToolParameters;
  };
};

/** 流式分片里的工具调用增量：id/name 通常首片给全，arguments 会被切成多段。 */
export interface StreamToolCallDelta {
  index?: number;
  id?: string;
  type?: string;
  function?: { name?: string; arguments?: string };
}

export interface ChatCompletionChunk {
  choices?: Array<{
    delta?: {
      content?: string | null;
      tool_calls?: StreamToolCallDelta[];
    };
    finish_reason?: string | null;
  }>;
}

/** 流式一步的产物：边产出文字 token，边攒工具调用。 */
export type StreamStepEvent =
  | { type: "token"; token: string }
  | { type: "step"; step: ModelStep };

export interface OpenAiCompatibleClient {
  streamChat(input: {
    model: string;
    messages: LlmMessage[];
    signal?: AbortSignal;
  }): AsyncIterable<string>;

  completeChat(input: {
    model: string;
    messages: LlmMessage[];
    tools?: readonly OpenAiTool[];
    signal?: AbortSignal;
  }): Promise<ModelStep>;

  /**
   * 带工具的流式一步。最后一定 yield 一个 `step`：有工具调用就是 tool_calls，
   * 否则是 final。调用方按 `step` 决定下一步，token 可直接推给前端。
   */
  streamStep(input: {
    model: string;
    messages: LlmMessage[];
    tools?: readonly OpenAiTool[];
    signal?: AbortSignal;
  }): AsyncIterable<StreamStepEvent>;
}

export function createOpenAiCompatibleClient(opts: {
  /** 支持设置热更新：每次请求时取最新凭证 */
  getCredentials: () => { baseUrl: string; apiKey?: string };
}): OpenAiCompatibleClient {
  return {
    async *streamChat({ model, messages, signal }) {
      const { baseUrl: rawBase, apiKey } = opts.getCredentials();
      const baseUrl = rawBase.replace(/\/$/, "");
      if (!apiKey) {
        yield* mockStream(messages);
        return;
      }

      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: messages.map(toWireMessage),
          stream: true,
        }),
        signal,
      });

      if (!response.ok || !response.body) {
        const detail = await response.text().catch(() => "");
        throw new Error(`LLM 请求失败 (${response.status}): ${detail || response.statusText}`);
      }

      yield* readSseContent(response.body);
    },

    async completeChat({ model, messages, tools, signal }) {
      const { baseUrl: rawBase, apiKey } = opts.getCredentials();
      const baseUrl = rawBase.replace(/\/$/, "");
      if (!apiKey) {
        return { kind: "final", content: mockReplyText(messages) };
      }

      const payload: {
        model: string;
        messages: Array<Record<string, unknown>>;
        stream: false;
        tools?: readonly OpenAiTool[];
      } = {
        model,
        messages: messages.map(toWireMessage),
        stream: false,
      };
      if (tools && tools.length > 0) {
        payload.tools = tools;
      }

      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
        signal,
      });

      if (!response.ok || !response.body) {
        const detail = await response.text().catch(() => "");
        throw new Error(`LLM 请求失败 (${response.status}): ${detail || response.statusText}`);
      }

      return parseModelStep(await response.json());
    },

    async *streamStep({ model, messages, tools, signal }) {
      const { baseUrl: rawBase, apiKey } = opts.getCredentials();
      const baseUrl = rawBase.replace(/\/$/, "");
      if (!apiKey) {
        // 无 Key 时保持与 completeChat 一致的 mock 语义，一步终答
        const content = mockReplyText(messages);
        for (const ch of content) {
          yield { type: "token", token: ch };
          await delay(8);
        }
        yield { type: "step", step: { kind: "final", content } };
        return;
      }

      const payload: Record<string, unknown> = {
        model,
        messages: messages.map(toWireMessage),
        stream: true,
      };
      if (tools && tools.length > 0) payload.tools = tools;

      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
        signal,
      });

      if (!response.ok || !response.body) {
        const detail = await response.text().catch(() => "");
        throw new Error(`LLM 请求失败 (${response.status}): ${detail || response.statusText}`);
      }

      const assembler = createStreamAssembler();
      for await (const chunk of readSseChunks(response.body)) {
        const choice = chunk.choices?.[0];
        const delta = choice?.delta;
        if (delta?.content) {
          assembler.pushContent(delta.content);
          yield { type: "token", token: delta.content };
        }
        if (delta?.tool_calls) assembler.pushToolDeltas(delta.tool_calls);
      }
      yield { type: "step", step: assembler.finish() };
    },
  };
}

/** 外部补全 JSON 进入 ModelStep 的唯一入口。finish_reason 不参与判定。 */
export function parseModelStep(body: unknown): ModelStep {
  if (!isRecord(body) || !Array.isArray(body.choices)) {
    throw new Error("LLM 响应缺少 choices");
  }
  const choice = body.choices[0];
  if (!isRecord(choice)) {
    throw new Error("LLM 响应缺少 choices");
  }

  const message = isRecord(choice.message) ? choice.message : {};
  const content = typeof message.content === "string" ? message.content : null;
  const calls = readToolCalls(message.tool_calls);
  if (calls) {
    return { kind: "tool_calls", content, calls };
  }
  return { kind: "final", content: content ?? "" };
}

function toWireMessage(message: LlmMessage): Record<string, unknown> {
  if (message.role === "tool") {
    return {
      role: "tool",
      tool_call_id: message.toolCallId,
      content: message.content,
    };
  }
  if ("toolCalls" in message) {
    return {
      role: "assistant",
      content: message.content,
      tool_calls: message.toolCalls.map((call) => ({
        id: call.id,
        type: "function",
        function: {
          name: call.name,
          arguments: call.argumentsJson,
        },
      })),
    };
  }
  return { role: message.role, content: message.content };
}

function readToolCalls(raw: unknown): [ToolCall, ...ToolCall[]] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const calls: ToolCall[] = [];
  for (let index = 0; index < raw.length; index += 1) {
    const item = raw[index];
    if (!isRecord(item)) continue;
    const fn = item.function;
    if (!isRecord(fn) || typeof fn.name !== "string" || fn.name.length === 0) continue;
    calls.push({
      id: toolCallIdAt(item.id, index),
      name: fn.name,
      argumentsJson: toolArgumentsJson(fn.arguments),
    });
  }
  const first = calls[0];
  if (!first) return undefined;
  return [first, ...calls.slice(1)];
}

function toolArgumentsJson(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === undefined) return "{}";
  return JSON.stringify(value) ?? "{}";
}

function toolCallIdAt(value: unknown, index: number): ToolCallId {
  if (typeof value === "string" && isToolCallId(value)) return value;
  const fallback = `call_${index}`;
  if (!isToolCallId(fallback)) {
    throw new Error("工具调用缺少 id");
  }
  return fallback;
}

/** 流式分片里 id 可能缺片，按 index 补一个稳定占位，让 registry 能对上结果。 */
function streamToolCallIdAt(value: string | undefined, index: number): ToolCallId {
  return toolCallIdAt(value, index);
}

/**
 * 把 SSE 增量拼回一个 ModelStep。
 * 有的供应商一次给全 tool_calls，有的把 arguments 逐字符切碎，
 * 所以按 index 归并、arguments 累积拼接，而不是假设每片完整。
 */
function createStreamAssembler(): {
  pushContent(text: string): void;
  pushToolDeltas(deltas: readonly StreamToolCallDelta[]): void;
  finish(): ModelStep;
} {
  let content = "";
  const partials = new Map<number, { id?: string; name: string; argumentsJson: string }>();

  return {
    pushContent(text) {
      content += text;
    },
    pushToolDeltas(deltas) {
      for (const delta of deltas) {
        const index = typeof delta.index === "number" ? delta.index : 0;
        const current = partials.get(index) ?? { name: "", argumentsJson: "" };
        if (delta.id) current.id = delta.id;
        if (delta.function?.name) current.name = delta.function.name;
        if (delta.function?.arguments) current.argumentsJson += delta.function.arguments;
        partials.set(index, current);
      }
    },
    finish() {
      const calls: ToolCall[] = [];
      for (const [index, partial] of [...partials.entries()].sort((a, b) => a[0] - b[0])) {
        // 名字为空说明这一片只是 id 占位，没有真正的调用意图，跳过
        if (!partial.name) continue;
        calls.push({
          id: streamToolCallIdAt(partial.id, index),
          name: partial.name,
          argumentsJson: partial.argumentsJson.trim() || "{}",
        });
      }
      const first = calls[0];
      if (!first) return { kind: "final", content };
      return { kind: "tool_calls", content: content || null, calls: [first, ...calls.slice(1)] };
    },
  };
}

/** 逐条产出解析后的 SSE JSON；畸形行跳过而不中断整个回合。 */
async function* readSseChunks(body: ReadableStream<Uint8Array>): AsyncIterable<ChatCompletionChunk> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n");
    buffer = parts.pop() ?? "";

    for (const line of parts) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const data = trimmed.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try {
        yield JSON.parse(data) as ChatCompletionChunk;
      } catch {
        // 半帧或供应商私有字段：跳过这一行，后续分片继续
      }
    }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mockReplyText(messages: readonly LlmMessage[]): string {
  let lastUser = "";
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (message?.role === "user") {
      lastUser = message.content;
      break;
    }
  }
  return `（未配置 MELOBOX_OPENAI_API_KEY，这是 mock 回复）收到：${lastUser}`;
}

async function* mockStream(messages: LlmMessage[]): AsyncIterable<string> {
  const text = mockReplyText(messages);
  for (const ch of text) {
    yield ch;
    await delay(8);
  }
}

async function* readSseContent(body: ReadableStream<Uint8Array>): AsyncIterable<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n");
    buffer = parts.pop() ?? "";

    for (const line of parts) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const data = trimmed.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try {
        const chunk = JSON.parse(data) as ChatCompletionChunk;
        const token = chunk.choices?.[0]?.delta?.content;
        if (token) yield token;
      } catch {
        // 忽略畸形 SSE 行，继续读后续 chunk
      }
    }
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
