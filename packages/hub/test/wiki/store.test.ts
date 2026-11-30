import { describe, expect, it } from "vitest";
import { createTestWorkspace } from "../helpers/workspace.js";

describe("wiki store", () => {
  it("writes and searches pages", () => {
    const { workspace } = createTestWorkspace();
    workspace.wiki.write({
      slug: "购物-周末",
      title: "周末购物",
      content: "- 牛奶\n- 鸡蛋",
    });
    const hit = workspace.wiki.search("牛奶");
    expect(hit).toHaveLength(1);
    expect(hit[0]?.slug).toBe("购物-周末");
    expect(workspace.wiki.read("购物-周末")?.title).toBe("周末购物");
  });
});
