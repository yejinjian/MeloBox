import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  composeAgentSystemPersona,
  defaultAgentPersonality,
  getPersonalityPrompt,
} from "../../src/agents/personaCompose.js";
import { closeDatabase, openDatabase } from "../../src/db/open.js";

const FALLBACK = "默认风格: 专业、友好、简洁。";

describe("personality prompt", () => {
  afterEach(() => {
    closeDatabase();
  });

  it("maps the three family agents and falls back to gentle", () => {
    expect(defaultAgentPersonality("family-helper")).toBe("cute");
    expect(defaultAgentPersonality("family-notes")).toBe("blunt");
    expect(defaultAgentPersonality("family-weather")).toBe("chatty");
    expect(defaultAgentPersonality("other")).toBe("gentle");
  });

  it("uses the stored preset, custom text, or the default line", () => {
    expect(getPersonalityPrompt("gentle")).toBe(FALLBACK);

    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-persona-"));
    openDatabase(dataDir);

    const text = composeAgentSystemPersona("你是笔记助手。", "blunt");
    expect(text.startsWith("你是笔记助手。\n\n## Personality\n")).toBe(true);
    expect(text).toContain("性格: 直球选手");
    expect(text).toContain("描述: 不绕弯不废话");
    expect(text).toContain("特征: 直率, 简洁, 高效, 干脆");
    expect(text).toContain("说话风格: 极简回复");

    expect(getPersonalityPrompt("custom", "  像猫  ")).toBe("自定义性格: 像猫");
    expect(getPersonalityPrompt("custom", "  ")).toBe(FALLBACK);
    expect(getPersonalityPrompt("missing")).toBe(FALLBACK);
    expect(composeAgentSystemPersona("人设", "missing")).toBe(`人设\n\n## Personality\n${FALLBACK}`);
  });
});
