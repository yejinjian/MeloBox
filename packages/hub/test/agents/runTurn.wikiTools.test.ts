import { afterEach, describe, expect, it } from "vitest";
import { runAssistantTurn } from "../../src/agents/runTurn.js";
import { SessionsStore } from "../../src/sessions/store.js";
import { UsageStore } from "../../src/usage/store.js";
import { isToolCallId } from "../../src/tools/types.js";
import { stepClient } from "../helpers/llm.js";
import { createTestWorkspace } from "../helpers/workspace.js";

afterEach(() => {
  SessionsStore.clear();
  UsageStore.clear();
});

describe("runAssistantTurn wiki tools", () => {
  it("writes a wiki page when the model calls wiki_write", async () => {
    const { workspace } = createTestWorkspace();
    const client = stepClient((input, round) => {
      if (round === 1) {
        expect(input.tools?.some((t) => t.function.name === "wiki_write")).toBe(true);
        const id = "call_wiki";
        if (!isToolCallId(id)) throw new Error("bad id");
        return {
          kind: "tool_calls",
          content: null,
          calls: [
            {
              id,
              name: "wiki_write",
              argumentsJson: JSON.stringify({
                slug: "p0-probe",
                title: "P0探针",
                content: "明天买菜",
              }),
            },
          ],
        };
      }
      const tool = input.messages.find((m) => m.role === "tool");
      expect(tool?.role).toBe("tool");
      if (tool?.role !== "tool") throw new Error("missing tool");
      expect(tool.content).toContain('"ok":true');
      return { kind: "final", content: "已记下" };
    });

    const session = SessionsStore.create({ mode: "agent" });
    const chunks: string[] = [];
    for await (const event of runAssistantTurn({
      session,
      userText: "记一下：明天买菜",
      client,
      model: "test-model",
      llmConfigured: true,
      wiki: workspace.wiki,
      workspaceDir: workspace.workspaceDir,
    })) {
      if (event.type === "token") chunks.push(event.token);
    }

    expect(chunks.join("")).toBe("已记下");
    const page = workspace.wiki.read("p0-probe");
    expect(page?.content).toContain("明天买菜");
  });
});
