import { mkdirSync, writeFileSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createFileTools } from "../../src/tools/fileTools.js";
import { createToolRegistry } from "../../src/tools/registry.js";
import { isToolCallId } from "../../src/tools/types.js";

describe("file tools", () => {
  it("lists and reads inside sandbox, denies escape", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "melobox-files-"));
    mkdirSync(path.join(root, "notes"), { recursive: true });
    writeFileSync(path.join(root, "notes", "a.txt"), "hello-family", "utf8");

    const registry = createToolRegistry(createFileTools(root));
    const id = "c1";
    if (!isToolCallId(id)) throw new Error("bad id");

    const listed = JSON.parse(
      await registry.execute({
        id,
        name: "file_list",
        argumentsJson: JSON.stringify({ path: "notes" }),
      }),
    ) as { entries: Array<{ name: string }> };
    expect(listed.entries.some((e) => e.name === "a.txt")).toBe(true);

    const read = JSON.parse(
      await registry.execute({
        id,
        name: "file_read",
        argumentsJson: JSON.stringify({ path: "notes/a.txt" }),
      }),
    ) as { content: string };
    expect(read.content).toBe("hello-family");

    const denied = JSON.parse(
      await registry.execute({
        id,
        name: "file_read",
        argumentsJson: JSON.stringify({ path: "../secret" }),
      }),
    ) as { error: string };
    expect(denied.error).toMatch(/沙箱/);
  });
});
