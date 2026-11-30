import path from "node:path";
import { describe, expect, it } from "vitest";
import { resolveWorkspacePath } from "../../src/tools/sandbox.js";

describe("resolveWorkspacePath", () => {
  it("allows relative paths inside workspace", () => {
    const root = path.resolve("/tmp/melobox-ws");
    expect(resolveWorkspacePath(root, "wiki/a.md")).toBe(path.join(root, "wiki/a.md"));
  });

  it("rejects escape", () => {
    const root = path.resolve("/tmp/melobox-ws");
    expect(() => resolveWorkspacePath(root, "../etc/passwd")).toThrow(/沙箱/);
  });
});
