import { afterEach, describe, expect, it } from "vitest";
import { runAssistantTurn } from "../../src/agents/runTurn.js";
import type { OpenAiCompatibleClient } from "../../src/models/openaiCompatible.js";
import { SessionsStore } from "../../src/sessions/store.js";
import { UsageStore } from "../../src/usage/store.js";
import { createTestWorkspace } from "../helpers/workspace.js";

afterEach(() => {
  SessionsStore.clear();
  UsageStore.clear();
});

function clientThatRecordsTools(seen: string[][]): OpenAiCompatibleClient {
  return {
    async *streamChat() {
      throw new Error("本测试不应调用 streamChat");
    },
    async completeChat() {
      throw new Error("Agent 模式不应调用 completeChat");
    },
    async *streamStep(input) {
      seen.push((input.tools ?? []).map((tool) => tool.function.name));
      yield { type: "token", token: "好" };
      yield { type: "step", step: { kind: "final", content: "好" } };
    },
  };
}

describe("runAssistantTurn skill filter", () => {
  it("gives notes skills wiki tools and withholds task tools", async () => {
    const { workspace } = createTestWorkspace();
    const seen: string[][] = [];
    const session = SessionsStore.create({ mode: "agent", agentId: "family-notes" });
    const chunks: string[] = [];
    for await (const event of runAssistantTurn({
      session,
      userText: "整理一条笔记",
      client: clientThatRecordsTools(seen),
      model: "test",
      llmConfigured: true,
      skills: workspace.skills,
      skillSlugs: ["family-notes"],
      wiki: workspace.wiki,
      workspaceDir: workspace.workspaceDir,
      scheduler: workspace.scheduler,
    })) {
      if (event.type === "token") chunks.push(event.token);
    }

    expect(chunks.join("")).toBe("好");
    expect(seen[0]).toContain("wiki_write");
    expect(seen[0]).not.toContain("tasks_create");
    expect(seen[0]).toContain("file_read");
  });

  it("gives calendar skills task tools and withholds wiki tools", async () => {
    const { workspace } = createTestWorkspace();
    const seen: string[][] = [];
    const session = SessionsStore.create({ mode: "agent", agentId: "family-weather" });
    for await (const _token of runAssistantTurn({
      session,
      userText: "设个提醒",
      client: clientThatRecordsTools(seen),
      model: "test",
      llmConfigured: true,
      skills: workspace.skills,
      skillSlugs: ["family-calendar"],
      wiki: workspace.wiki,
      workspaceDir: workspace.workspaceDir,
      scheduler: workspace.scheduler,
    })) {
      // 只关心模型看见的工具
    }

    expect(seen[0]).toContain("tasks_create");
    expect(seen[0]).not.toContain("wiki_write");
    expect(seen[0]).not.toContain("weather_query");
    expect(seen[0]).toContain("file_read");
    expect(seen[0]).toContain("shell_exec");
  });

  it("gives weather_query only to family-weather skill", async () => {
    const { workspace } = createTestWorkspace();
    const seen: string[][] = [];
    const session = SessionsStore.create({ mode: "agent", agentId: "family-weather" });
    for await (const _token of runAssistantTurn({
      session,
      userText: "今天天气",
      client: clientThatRecordsTools(seen),
      model: "test",
      llmConfigured: true,
      skills: workspace.skills,
      skillSlugs: ["family-weather"],
      wiki: workspace.wiki,
      workspaceDir: workspace.workspaceDir,
      scheduler: workspace.scheduler,
    })) {
      // 只关心模型看见的工具
    }
    expect(seen[0]).toContain("weather_query");
    expect(seen[0]).not.toContain("tasks_create");
    expect(seen[0]).not.toContain("wiki_write");
  });
});
