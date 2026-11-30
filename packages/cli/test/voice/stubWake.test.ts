import { describe, expect, it } from "vitest";
import { createStubWakeEngine } from "../../src/voice/stubWake.js";

describe("createStubWakeEngine", () => {
  it("resolves waiters when injectWake is called", async () => {
    const wake = createStubWakeEngine();
    const ac = new AbortController();
    const pending = wake.waitForWake(ac.signal);
    wake.injectWake();
    await expect(pending).resolves.toBeUndefined();
  });

  it("rejects when aborted", async () => {
    const wake = createStubWakeEngine();
    const ac = new AbortController();
    const pending = wake.waitForWake(ac.signal);
    ac.abort(new Error("stop"));
    await expect(pending).rejects.toThrow("stop");
  });
});
