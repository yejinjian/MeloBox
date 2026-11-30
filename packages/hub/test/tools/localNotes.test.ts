import { describe, expect, it } from "vitest";
import { tryLocalNotesWrite } from "../../src/tools/localNotes.js";
import { createTestWorkspace } from "../helpers/workspace.js";

describe("tryLocalNotesWrite", () => {
  it("writes wiki from 记一下 utterance", () => {
    const { workspace } = createTestWorkspace();
    const msg = tryLocalNotesWrite(workspace.wiki, "记一下明天带伞");
    expect(msg).toContain("已写入 Wiki");
    expect(workspace.wiki.list().length).toBe(1);
    expect(workspace.wiki.list()[0]?.content).toContain("明天带伞");
  });
});
