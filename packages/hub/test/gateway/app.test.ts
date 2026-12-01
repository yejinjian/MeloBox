import { afterEach, describe, expect, it } from "vitest";
import { AgentsStore } from "../../src/agents/store.js";
import { createApp } from "../../src/gateway/app.js";
import type { OpenAiCompatibleClient } from "../../src/models/openaiCompatible.js";
import { SessionsStore } from "../../src/sessions/store.js";
import { UsageStore } from "../../src/usage/store.js";
import { createTestWorkspace } from "../helpers/workspace.js";

const mockLlm: OpenAiCompatibleClient = {
  async *streamChat() {
    yield "你好";
    yield "，家庭";
  },
  async completeChat() {
    throw new Error("本测试不应调用 completeChat");
  },
};

describe("hub gateway", () => {
  afterEach(() => {
    SessionsStore.clear();
    UsageStore.clear();
    AgentsStore.reset();
  });

  it("reports health", async () => {
    const { config, workspace } = createTestWorkspace();
    const app = createApp({ config, llm: mockLlm, workspace });
    const res = await app.request("/api/health");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.skills).toBeGreaterThanOrEqual(5);
  });

  it("creates a session and streams a turn", async () => {
    const { config, workspace } = createTestWorkspace();
    const app = createApp({ config, llm: mockLlm, workspace });
    const created = await app.request("/api/sessions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "chat" }),
    });
    expect(created.status).toBe(201);
    const session = await created.json();

    const patched = await app.request(`/api/sessions/${session.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "agent" }),
    });
    expect(patched.status).toBe(200);
    expect((await patched.json()).mode).toBe("agent");

    const stream = await app.request(`/api/sessions/${session.id}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: "你好小盒" }),
    });
    expect(stream.status).toBe(200);
    const text = await stream.text();
    expect(text).toContain("event: token");
    expect(text).toContain("你好");
    expect(text).toContain("event: done");

    const loaded = SessionsStore.get(session.id);
    expect(loaded?.messages.map((m) => m.role)).toEqual(["user", "assistant"]);
    expect(loaded?.messages[1]?.content).toBe("你好，家庭");
  });

  it("inbound routes and streams with meta", async () => {
    const { config, workspace } = createTestWorkspace();
    const app = createApp({ config, llm: mockLlm, workspace });
    const stream = await app.request("/api/inbound", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: "今天天气如何", clientId: "cli-1" }),
    });
    expect(stream.status).toBe(200);
    const text = await stream.text();
    expect(text).toContain("event: meta");
    expect(text).toContain("family-weather");
    expect(text).toContain("event: token");
    expect(text).toContain("background");

    const usage = await app.request("/api/usage");
    expect((await usage.json()).summary.calls).toBeGreaterThanOrEqual(1);
  });

  it("lists skills and writes wiki via API", async () => {
    const { config, workspace } = createTestWorkspace();
    const app = createApp({ config, llm: mockLlm, workspace });

    const skills = await app.request("/api/skills");
    expect((await skills.json()).items.length).toBeGreaterThanOrEqual(5);

    const written = await app.request("/api/wiki", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slug: "demo", title: "演示", content: "hello wiki" }),
    });
    expect(written.status).toBe(201);

    const listed = await app.request("/api/wiki?q=hello");
    expect((await listed.json()).items[0].slug).toBe("demo");
  });

  it("agent mode 记一下 writes wiki without LLM key", async () => {
    const { config, workspace } = createTestWorkspace();
    const app = createApp({ config, llm: mockLlm, workspace });
    const created = await app.request("/api/sessions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "agent" }),
    });
    const session = await created.json();

    const stream = await app.request(`/api/sessions/${session.id}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: "记一下周六烧烤" }),
    });
    const text = await stream.text();
    expect(text).toContain("已写入 Wiki");
    expect(workspace.wiki.list().some((p) => p.content.includes("周六烧烤"))).toBe(true);
  });

  it("creates job and SSE flushes pending delivery", async () => {
    const { config, workspace } = createTestWorkspace();
    const app = createApp({ config, llm: mockLlm, workspace });
    const created = await app.request("/api/jobs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        type: "reminder",
        title: "测试",
        text: "到点了",
        schedule: { kind: "once", at: new Date(Date.now() - 500).toISOString() },
      }),
    });
    expect(created.status).toBe(201);
    const job = await created.json();

    // 手动 enqueue 模拟 runner 触发（无在线听筒 → *online orphan）
    workspace.scheduler.enqueueDeliveries(job, job.text);

    const res = await app.request(
      "/api/clients/events?clientId=cli-test&ttsEnabled=true",
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/event-stream");

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let deliveryId: string | undefined;
    while (!deliveryId) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const match = buffer.match(/event: delivery\ndata: ({.*})/);
      if (match?.[1]) {
        deliveryId = (JSON.parse(match[1]) as { id: string }).id;
      }
    }
    await reader.cancel();
    expect(deliveryId).toBeTruthy();

    const ack = await app.request(`/api/deliveries/${deliveryId}/ack`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ clientId: "cli-test" }),
    });
    expect(ack.status).toBe(200);
  });

  it("lists 12 personalities and rejects builtin edits", async () => {
    const { config, workspace } = createTestWorkspace();
    const app = createApp({ config, llm: mockLlm, workspace });

    const listed = await app.request("/api/personalities");
    expect(listed.status).toBe(200);
    const items = (await listed.json()).items as Array<{ id: string; name: string }>;
    expect(items).toHaveLength(12);
    expect(items.map((item) => item.id)).toContain("grumpy");
    expect(items.map((item) => item.id)).toContain("zen");

    const blocked = await app.request("/api/personalities/gentle", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "改名" }),
    });
    expect(blocked.status).toBe(403);

    const created = await app.request("/api/personalities", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "家里的猫",
        description: "喵",
        traits: ["软"],
        speakingStyle: "短句。",
      }),
    });
    expect(created.status).toBe(201);
    expect((await created.json()).isBuiltin).toBe(false);

    const again = await app.request("/api/personalities");
    expect((await again.json()).items).toHaveLength(13);
  });

  it("injects the default agent personality into the system prompt", async () => {
    const seen: string[] = [];
    const llm: OpenAiCompatibleClient = {
      async *streamChat(input) {
        const system = input.messages.find((message) => message.role === "system");
        if (system && system.role === "system") seen.push(system.content);
        yield "好";
      },
      async completeChat() {
        throw new Error("本测试不应调用 completeChat");
      },
    };
    const { config, workspace } = createTestWorkspace();
    const app = createApp({ config, llm, workspace });
    const created = await app.request("/api/sessions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "chat", agentId: "family-helper" }),
    });
    expect(created.status).toBe(201);
    const session = await created.json();

    const stream = await app.request(`/api/sessions/${session.id}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: "在吗" }),
    });
    expect(stream.status).toBe(200);
    await stream.text();
    expect(seen[0]).toContain("## Personality");
    expect(seen[0]).toContain("性格: 软萌助手");
  });

  it("streams agent tokens progressively and forwards tool frames", async () => {
    let round = 0;
    const llm: OpenAiCompatibleClient = {
      async *streamChat() {
        throw new Error("Agent 模式不应调用 streamChat");
      },
      async completeChat() {
        throw new Error("Agent 模式不应调用 completeChat");
      },
      async *streamStep(input) {
        round += 1;
        if (round === 1) {
          yield { type: "token", token: "我先查" };
          yield {
            type: "step",
            step: {
              kind: "tool_calls",
              content: "我先查",
              calls: [
                {
                  id: "call_gateway" as never,
                  name: "wiki_list",
                  argumentsJson: "{}",
                },
              ],
            },
          };
          return;
        }
        expect(input.messages.some((m) => m.role === "tool")).toBe(true);
        yield { type: "token", token: "查到了" };
        yield { type: "step", step: { kind: "final", content: "查到了" } };
      },
    };

    const { config, workspace } = createTestWorkspace();
    // 显式给一个占位 Key：Agent 模式只有在 llmConfigured 为真时才走工具环
    const configured = { ...config, openai: { ...config.openai, apiKey: "test-key" } };
    const app = createApp({ config: configured, llm, workspace });
    const created = await app.request("/api/sessions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "agent" }),
    });
    const session = await created.json();

    const res = await app.request(`/api/sessions/${session.id}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: "查一下笔记" }),
    });
    const text = await res.text();

    // 文字分两次到达：工具前的前言 + 工具后的终答
    expect(text).toContain('{"token":"我先查"}');
    expect(text).toContain('{"token":"查到了"}');
    expect(text).toContain("event: tool");
    expect(text).toContain('"name":"wiki_list"');
    // 工具帧必须夹在两段文字之间，否则前端无法按顺序渲染
    expect(text.indexOf("event: tool")).toBeGreaterThan(text.indexOf('{"token":"我先查"}'));
    expect(text.indexOf("event: tool")).toBeLessThan(text.indexOf('{"token":"查到了"}'));
    expect(text).toContain("event: done");

    const loaded = SessionsStore.get(session.id);
    expect(loaded?.messages.map((m) => m.role)).toEqual(["user", "event", "assistant"]);
  });

  it("inbound streams tool frames too", async () => {
    const llm: OpenAiCompatibleClient = {
      async *streamChat() {
        throw new Error("不应调用");
      },
      async completeChat() {
        throw new Error("不应调用");
      },
      async *streamStep(input) {
        const hasTool = input.messages.some((m) => m.role === "tool");
        if (!hasTool) {
          yield {
            type: "step",
            step: {
              kind: "tool_calls",
              content: null,
              calls: [{ id: "call_in" as never, name: "wiki_list", argumentsJson: "{}" }],
            },
          };
          return;
        }
        yield { type: "token", token: "好" };
        yield { type: "step", step: { kind: "final", content: "好" } };
      },
    };

    const { config, workspace } = createTestWorkspace();
    // 同样需要一个占位 Key，否则入站会走无 Key 的本地捷径而不是工具环
    const configured = { ...config, openai: { ...config.openai, apiKey: "test-key" } };
    const app = createApp({ config: configured, llm, workspace });
    const res = await app.request("/api/inbound", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: "帮我看看笔记", clientId: "cli-1" }),
    });
    const text = await res.text();

    expect(text).toContain("event: meta");
    expect(text).toContain("event: tool");
    expect(text).toContain('{"token":"好"}');
  });

  it("exposes doctor report without auth", async () => {
    const { config, workspace } = createTestWorkspace();
    const app = createApp({ config, llm: mockLlm, workspace });
    const res = await app.request("/api/doctor");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.service).toBe("melobox-hub");
    expect(body.checks.some((c: { id: string }) => c.id === "skills")).toBe(true);
  });

  it("enforces bearer when remote access is enabled", async () => {
    const { loadConfig } = await import("../../src/config.js");
    const { openWorkspace } = await import("../../src/workspace.js");
    const { dataDir, seedDir } = createTestWorkspace();
    const config = loadConfig({
      MELOBOX_DATA_DIR: dataDir,
      MELOBOX_REMOTE_ACCESS: "true",
      MELOBOX_TOKEN: "secret-token",
    });
    const workspace = openWorkspace(config, { seedDir });
    const app = createApp({ config, llm: mockLlm, workspace });

    const openHealth = await app.request("/api/health");
    expect(openHealth.status).toBe(200);
    expect((await openHealth.json()).authRequired).toBe(true);

    const openDoctor = await app.request("/api/doctor");
    expect(openDoctor.status).toBe(200);

    const denied = await app.request("/api/sessions");
    expect(denied.status).toBe(401);

    const allowed = await app.request("/api/sessions", {
      headers: { authorization: "Bearer secret-token" },
    });
    expect(allowed.status).toBe(200);
  });
});
