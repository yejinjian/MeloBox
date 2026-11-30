import { afterEach, describe, expect, it } from "vitest";
import { runAssistantTurn } from "../../src/agents/runTurn.js";
import type { OpenAiCompatibleClient } from "../../src/models/openaiCompatible.js";
import { SessionsStore } from "../../src/sessions/store.js";
import { UsageStore } from "../../src/usage/store.js";
import { isToolCallId } from "../../src/tools/types.js";
import { createTestWorkspace } from "../helpers/workspace.js";

afterEach(() => {
  SessionsStore.clear();
  UsageStore.clear();
});

describe("runAssistantTurn job tools", () => {
  it("creates a reminder via tasks_create", async () => {
    const { workspace } = createTestWorkspace();
    let round = 0;
    const at = new Date(Date.now() + 60_000).toISOString();
    const client: OpenAiCompatibleClient = {
      async *streamChat() {
        throw new Error("本测试不应调用 streamChat");
      },
      async completeChat(input) {
        round += 1;
        if (round === 1) {
          expect(input.tools?.some((t) => t.function.name === "tasks_create")).toBe(true);
          const id = "call_job";
          if (!isToolCallId(id)) throw new Error("bad id");
          return {
            kind: "tool_calls",
            content: null,
            calls: [
              {
                id,
                name: "tasks_create",
                argumentsJson: JSON.stringify({
                  type: "reminder",
                  title: "工具闹钟",
                  text: "该起床了",
                  schedule: { kind: "once", at },
                }),
              },
            ],
          };
        }
        const tool = input.messages.find((m) => m.role === "tool");
        expect(tool?.role).toBe("tool");
        if (tool?.role !== "tool") throw new Error("missing");
        expect(tool.content).toContain('"ok":true');
        return { kind: "final", content: "闹钟已设" };
      },
    };

    const session = SessionsStore.create({ mode: "agent" });
    const chunks: string[] = [];
    for await (const token of runAssistantTurn({
      session,
      userText: "设个闹钟",
      client,
      model: "test",
      llmConfigured: true,
      wiki: workspace.wiki,
      workspaceDir: workspace.workspaceDir,
      scheduler: workspace.scheduler,
    })) {
      chunks.push(token);
    }

    expect(chunks.join("")).toBe("闹钟已设");
    expect(workspace.scheduler.listJobs().some((j) => j.title === "工具闹钟")).toBe(true);
  });
});
