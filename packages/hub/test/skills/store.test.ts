import { describe, expect, it } from "vitest";
import { createTestWorkspace } from "../helpers/workspace.js";

describe("skills store + seed", () => {
  it("seeds builtin family skills and toggles enabled", () => {
    const { workspace } = createTestWorkspace();
    const items = workspace.skills.list();
    expect(items.map((s) => s.slug)).toEqual(
      expect.arrayContaining([
        "family-calendar",
        "cron-manager",
        "family-todo",
        "family-weather",
        "family-notes",
        "web-summary",
      ]),
    );

    const notes = workspace.skills.get("family-notes");
    expect(notes?.enabled).toBe(true);
    expect(notes?.always).toBe(true);

    const disabled = workspace.skills.setEnabled("web-summary", false);
    expect(disabled?.enabled).toBe(false);
    expect(workspace.skills.get("web-summary")?.enabled).toBe(false);

    const section = workspace.skills.buildPromptSection();
    expect(section).toContain("family-notes");
    expect(section).not.toContain("web-summary:");
  });
});
