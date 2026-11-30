import { describe, expect, it } from "vitest";
import { assertSafeOutboundUrl } from "../../src/tools/urlGuard.js";

describe("assertSafeOutboundUrl", () => {
  it("allows public https", () => {
    expect(assertSafeOutboundUrl("https://example.com/a").hostname).toBe("example.com");
  });

  it("rejects localhost and private ipv4", () => {
    expect(() => assertSafeOutboundUrl("http://127.0.0.1/x")).toThrow(/本机|内网/);
    expect(() => assertSafeOutboundUrl("http://192.168.1.1/x")).toThrow(/内网/);
    expect(() => assertSafeOutboundUrl("file:///etc/passwd")).toThrow(/协议/);
  });
});
