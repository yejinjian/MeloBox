import { describe, expect, it, vi } from "vitest";
import { createControlApp } from "../../src/control/server.js";

describe("control server", () => {
  it("exposes status and say", async () => {
    const say = vi.fn(async () => undefined);
    const app = createControlApp({
      getStatus: async () => ({ ok: true, profile: "desktop" }),
      reload: async () => undefined,
      say,
      utterance: async () => ({ reply: "hi" }),
      wake: () => undefined,
      shutdown: () => undefined,
    });

    const status = await app.request("/status");
    expect(status.status).toBe(200);
    expect(await status.json()).toMatchObject({ ok: true });

    const sayRes = await app.request("/say", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "测试" }),
    });
    expect(sayRes.status).toBe(200);
    expect(say).toHaveBeenCalledWith("测试");
  });
});
