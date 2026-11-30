import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createShellTools } from "../../src/tools/shellTools.js";

describe("shell_exec", () => {
  it("runs a safe command in workspace", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "melobox-shell-"));
    writeFileSync(path.join(dir, "hello.txt"), "hi");
    const [tool] = createShellTools(dir);
    const raw = await tool!.execute({ command: "cat hello.txt" });
    const parsed = JSON.parse(raw) as { code: number; stdout: string };
    expect(parsed.code).toBe(0);
    expect(parsed.stdout.trim()).toBe("hi");
  });

  it("returns error JSON for dangerous commands without running them", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "melobox-shell-bad-"));
    const [tool] = createShellTools(dir);
    const raw = await tool!.execute({ command: "rm -rf /" });
    const parsed = JSON.parse(raw) as { error: string };
    expect(parsed.error).toMatch(/危险命令/);
  });
});
