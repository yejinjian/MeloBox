import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveApiUrl } from "@/lib/http";

describe("resolveApiUrl", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps relative path when no hub base", () => {
    vi.stubGlobal("window", {});
    expect(resolveApiUrl("/api/health")).toBe("/api/health");
  });

  it("prefixes injected hub base", () => {
    vi.stubGlobal("window", { __MELOBOX_HUB_BASE__: "http://192.168.1.10:8787/" });
    expect(resolveApiUrl("/api/health")).toBe("http://192.168.1.10:8787/api/health");
  });
});
