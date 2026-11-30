import { afterEach, describe, expect, it } from "vitest";
import { AgentsStore } from "../../src/agents/store.js";
import type { OpenAiCompatibleClient } from "../../src/models/openaiCompatible.js";
import { routeInbound } from "../../src/router/route.js";

function llmReturning(text: string, seen: string[]): OpenAiCompatibleClient {
  return {
    async *streamChat(input) {
      seen.push(input.model);
      yield text;
    },
    async completeChat() {
      throw new Error("路由不应调用 completeChat");
    },
  };
}

describe("routeInbound", () => {
  afterEach(() => {
    AgentsStore.reset();
  });

  it("routes by keyword to notes agent", async () => {
    const result = await routeInbound({ text: "帮我记一下明天买菜" });
    expect(result.agentId).toBe("family-notes");
    expect(result.reason).toBe("rule");
  });

  it("prefers the longest overlapping keyword across agents", async () => {
    const created = AgentsStore.create({
      name: "长词笔记",
      persona: "测试",
      keywords: ["记笔记"],
      aliases: [],
      skills: ["family-notes"],
    });
    const result = await routeInbound({ text: "记笔记：只测路由" });
    expect(result.agentId).toBe(created.id);
    expect(result.detail).toContain("记笔记");
  });

  it("routes weather keyword", async () => {
    const result = await routeInbound({ text: "今天天气怎么样" });
    expect(result.agentId).toBe("family-weather");
  });

  it("falls back to default", async () => {
    const result = await routeInbound({ text: "讲个笑话" });
    expect(result.agentId).toBe("family-helper");
    expect(result.reason).toBe("default");
  });

  it("honors explicit agentId", async () => {
    const result = await routeInbound({ text: "随便", agentId: "family-weather" });
    expect(result).toEqual({ agentId: "family-weather", reason: "explicit" });
  });

  it("uses the small-model slot only after rules miss", async () => {
    const seen: string[] = [];
    const llm = llmReturning("family-weather", seen);

    const ruled = await routeInbound({
      text: "帮我记一下明天买菜",
      llm,
      routerModel: "small-router",
    });
    expect(ruled.agentId).toBe("family-notes");
    expect(ruled.reason).toBe("rule");
    expect(seen).toEqual([]);

    const slotted = await routeInbound({
      text: "讲个笑话",
      llm,
      routerModel: "small-router",
    });
    expect(slotted).toMatchObject({ agentId: "family-weather", reason: "llm" });
    expect(seen).toEqual(["small-router"]);

    const garbageSeen: string[] = [];
    const missed = await routeInbound({
      text: "讲个笑话",
      llm: llmReturning("not-an-agent", garbageSeen),
      routerModel: "small-router",
    });
    expect(missed).toEqual({ agentId: "family-helper", reason: "default" });
    expect(garbageSeen).toEqual(["small-router"]);

    const skipped: string[] = [];
    const noSlot = await routeInbound({
      text: "讲个笑话",
      llm: llmReturning("family-weather", skipped),
    });
    expect(noSlot).toEqual({ agentId: "family-helper", reason: "default" });
    expect(skipped).toEqual([]);
  });
});
