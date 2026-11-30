import { describe, expect, it } from "vitest";
import { buildSystemPrompt } from "../../src/modes/prompts.js";

describe("buildSystemPrompt", () => {
  it("keeps chat mode free of tool pretence", () => {
    const prompt = buildSystemPrompt("chat");
    expect(prompt).toContain("对话模式");
    expect(prompt).toContain("不要假装调用工具");
  });

  it("marks agent mode explicitly", () => {
    const prompt = buildSystemPrompt("agent");
    expect(prompt).toContain("Agent 模式");
    expect(prompt).toContain("wiki_write");
    expect(prompt).toContain("web_fetch");
    expect(prompt).toContain("weather_query");
    expect(prompt).toContain("shell_exec");
    expect(prompt).toContain("echo");
  });
});
