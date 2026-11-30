import { describe, expect, it } from "vitest";
import { resolveCliConfig } from "../src/config.js";

describe("resolveCliConfig", () => {
  it("defaults desktop TTS off and nas TTS on", () => {
    const desktop = resolveCliConfig({ profile: "desktop" });
    expect(desktop.ttsEnabled).toBe(false);
    expect(desktop.hubUrl).toBe("http://127.0.0.1:8787");

    const nas = resolveCliConfig({ profile: "nas" });
    expect(nas.ttsEnabled).toBe(true);
  });

  it("prefers CLI flags over defaults", () => {
    const cfg = resolveCliConfig({
      profile: "desktop",
      hub: "http://192.168.1.10:8787/",
      controlPort: 19000,
    });
    expect(cfg.hubUrl).toBe("http://192.168.1.10:8787");
    expect(cfg.controlPort).toBe(19000);
  });
});
