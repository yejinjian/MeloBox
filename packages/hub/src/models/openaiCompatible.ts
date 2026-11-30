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

export interface ChatCompletionChunk {
  choices?: Array<{
    delta?: { content?: string | null };
    finish_reason?: string | null;
  }>;
}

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
