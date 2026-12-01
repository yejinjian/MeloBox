import { afterEach, describe, expect, it, vi } from "vitest";
import { SessionsApi } from "@/api/sessions";
import { SessionsService } from "@/services/sessions";

vi.mock("@/api/sessions", () => ({
  SessionsApi: {
    health: vi.fn(),
    list: vi.fn(),
    get: vi.fn(),
    create: vi.fn(),
    setMode: vi.fn(),
    streamMessage: vi.fn(),
  },
}));

describe("SessionsService", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("reuses newest session when available", async () => {
    vi.mocked(SessionsApi.list).mockResolvedValue({
      items: [
        {
          id: "s1",
          agentId: "family-helper",
          mode: "agent",
          title: "你好",
          createdAt: "t0",
          updatedAt: "t1",
          messageCount: 2,
        },
      ],
    });
    vi.mocked(SessionsApi.get).mockResolvedValue({
      id: "s1",
      agentId: "family-helper",
      mode: "agent",
      title: "你好",
      messages: [],
      createdAt: "t0",
      updatedAt: "t1",
    });

    const session = await SessionsService.ensureSession();
    expect(session.id).toBe("s1");
    expect(SessionsApi.create).not.toHaveBeenCalled();
  });

  it("aggregates streamed tokens", async () => {
    vi.mocked(SessionsApi.streamMessage).mockImplementation(async (_id, _content, onEvent) => {
      onEvent("token", JSON.stringify({ token: "早" }));
      onEvent("token", JSON.stringify({ token: "安" }));
      onEvent("done", "{}");
    });

    const tokens: string[] = [];
    const result = await SessionsService.sendAndStream("s1", "hi", (t) => tokens.push(t));
    expect(tokens.join("")).toBe("早安");
    expect(result.assistantText).toBe("早安");
    expect(result.tools).toEqual([]);
  });

  it("surfaces tool events in arrival order without breaking the text stream", async () => {
    vi.mocked(SessionsApi.streamMessage).mockImplementation(async (_id, _content, onEvent) => {
      onEvent("token", JSON.stringify({ token: "我先查" }));
      onEvent("tool", JSON.stringify({ name: "wiki_search", output: '{"ok":true}' }));
      onEvent("token", JSON.stringify({ token: "到了" }));
      onEvent("done", "{}");
    });

    const traces: string[] = [];
    const result = await SessionsService.sendAndStream(
      "s1",
      "查笔记",
      () => {},
      (tool) => traces.push(`${tool.name}:${tool.output}`),
    );

    expect(result.assistantText).toBe("我先查到了");
    expect(result.tools).toHaveLength(1);
    expect(traces).toEqual(['wiki_search:{"ok":true}']);
  });

  it("ignores malformed tool frames instead of failing the turn", async () => {
    vi.mocked(SessionsApi.streamMessage).mockImplementation(async (_id, _content, onEvent) => {
      onEvent("tool", "{ not json");
      onEvent("token", JSON.stringify({ token: "好" }));
      onEvent("done", "{}");
    });

    const result = await SessionsService.sendAndStream("s1", "x", () => {});
    expect(result.assistantText).toBe("好");
    expect(result.tools).toEqual([]);
  });

  it("keeps the partial text when the stream reports an error", async () => {
    vi.mocked(SessionsApi.streamMessage).mockImplementation(async (_id, _content, onEvent) => {
      onEvent("token", JSON.stringify({ token: "半句" }));
      onEvent("error", JSON.stringify({ message: "LLM 请求失败 (500)" }));
    });

    await expect(SessionsService.sendAndStream("s1", "x", () => {})).rejects.toThrow("500");
  });
});
