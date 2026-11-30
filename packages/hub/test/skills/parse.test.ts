import { describe, expect, it } from "vitest";
import { parseSkillMarkdown } from "../../src/skills/parse.js";

describe("parseSkillMarkdown", () => {
  it("parses frontmatter and body", () => {
    const raw = `---
name: family-notes
description: 家庭笔记
version: 0.1.0
always: true
---

# 家庭笔记

正文
`;
    const parsed = parseSkillMarkdown(raw);
    expect(parsed.frontmatter.name).toBe("family-notes");
    expect(parsed.frontmatter.always).toBe(true);
    expect(parsed.body).toContain("家庭笔记");
  });
});
