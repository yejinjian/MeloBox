import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { AgentsStore } from "../../src/agents/store.js";
import { loadConfig } from "../../src/config.js";
import { createSettingsStore } from "../../src/settings/store.js";

describe("settings store", () => {
  afterEach(() => {
    AgentsStore.reset();
  });

  it("persists openai and persona and reloads", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-settings-"));
    const config = loadConfig({ MELOBOX_DATA_DIR: dataDir });
    const store = createSettingsStore(config);
    store.update({
      timezone: "UTC",
      openai: { model: "gpt-test", apiKey: "sk-secret-key", routerModel: "small-router" },
      persona: { name: "测试盒", text: "简短助手" },
    });

    const again = createSettingsStore(loadConfig({ MELOBOX_DATA_DIR: dataDir }));
    const pub = again.getPublic();
    expect(pub.timezone).toBe("UTC");
    expect(pub.openai.model).toBe("gpt-test");
    expect(pub.openai.routerModel).toBe("small-router");
    expect(again.getOpenAi().routerModel).toBe("small-router");
    expect(pub.openai.apiKeyConfigured).toBe(true);
    expect(pub.openai.apiKeySuffix).toBe("-key");
    expect(pub.persona.name).toBe("测试盒");
    expect(pub.persona.text).toBe("简短助手");
    expect(again.getOpenAi().apiKey).toBe("sk-secret-key");
  });
});
