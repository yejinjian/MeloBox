import { describe, expect, it } from "vitest";
import { createToolRegistry } from "../../src/tools/registry.js";
import { isToolCallId } from "../../src/tools/types.js";
import { createWebFetchTool } from "../../src/tools/webFetch.js";

describe("web_fetch", () => {
  it("rejects private urls without calling fetch", async () => {
    let called = false;
    const tool = createWebFetchTool({
      fetchImpl: async () => {
        called = true;
        return new Response("nope");
      },
    });
    const registry = createToolRegistry([tool]);
    const id = "c1";
    if (!isToolCallId(id)) throw new Error("bad id");
    const out = JSON.parse(
      await registry.execute({
        id,
        name: "web_fetch",
        argumentsJson: JSON.stringify({ url: "http://127.0.0.1/x" }),
      }),
    ) as { error: string };
    expect(out.error).toMatch(/本机|内网/);
    expect(called).toBe(false);
  });

  it("returns stripped text for public urls", async () => {
    const tool = createWebFetchTool({
      fetchImpl: async () =>
        new Response("<html><body><p>天气不错</p></body></html>", { status: 200 }),
    });
    const registry = createToolRegistry([tool]);
    const id = "c1";
    if (!isToolCallId(id)) throw new Error("bad id");
    const out = JSON.parse(
      await registry.execute({
        id,
        name: "web_fetch",
        argumentsJson: JSON.stringify({ url: "https://example.com/a" }),
      }),
    ) as { content: string };
    expect(out.content).toContain("天气不错");
  });
});
