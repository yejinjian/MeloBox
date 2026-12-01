import { afterEach, describe, expect, it, vi } from "vitest";
import { SessionsApi } from "@/api/sessions";

/**
 * 这段 SSE 是从真实启动的 Hub（连一个 OpenAI-compatible 兼容端点）抓下来的原文，
 * 不是手写的理想帧。用它校验前端解析器能吃下 Hub 真正会发的东西。
 */
const REAL_SSE_BODY = `event: tool
data: {"name":"wiki_search","output":"[{\\"slug\\":\\"fridge\\",\\"title\\":\\"冰箱\\"}]"}

event: token
data: {"token":"真"}

event: token
data: {"token":"链"}

event: token
data: {"token":"路"}

event: done
data: {}

`;

function fetchReturning(body: string): typeof fetch {
  return (async () =>
    new Response(body, {
      status: 200,
      headers: { "content-type": "text/event-stream" },
    })) as typeof fetch;
}

describe("SessionsApi.streamMessage against a real Hub SSE body", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("delivers the tool frame and every token frame in order", async () => {
    vi.stubGlobal("fetch", fetchReturning(REAL_SSE_BODY));
    const events: Array<{ event: string; data: string }> = [];

    await SessionsApi.streamMessage("s1", "帮我查笔记", (event, data) => {
      events.push({ event, data });
    });

    expect(events.map((e) => e.event)).toEqual([
      "tool",
      "token",
      "token",
      "token",
      "done",
    ]);

    const tool = JSON.parse(events[0]!.data) as { name: string; output: string };
    expect(tool.name).toBe("wiki_search");
    expect(tool.output).toContain("冰箱");

    const text = events
      .filter((e) => e.event === "token")
      .map((e) => (JSON.parse(e.data) as { token: string }).token)
      .join("");
    expect(text).toBe("真链路");
  });
});
