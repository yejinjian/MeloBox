import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { AgentsStore } from "../../src/agents/store.js";
import { loadConfig } from "../../src/config.js";
import { createApp } from "../../src/gateway/app.js";
import type { OpenAiCompatibleClient } from "../../src/models/openaiCompatible.js";
import { SessionsStore } from "../../src/sessions/store.js";
import { UsageStore } from "../../src/usage/store.js";
import { openWorkspace } from "../../src/workspace.js";
import { createTestWorkspace } from "../helpers/workspace.js";

const mockLlm: OpenAiCompatibleClient = {
  async *streamChat() {
    yield "x";
  },
  async completeChat() {
    throw new Error("本测试不应调用 completeChat");
  },
};

describe("hub web static", () => {
  afterEach(() => {
    SessionsStore.clear();
    UsageStore.clear();
    AgentsStore.reset();
  });

  it("serves index.html and SPA fallback when dist present", async () => {
    const { dataDir, seedDir } = createTestWorkspace();
    const dist = mkdtempSync(path.join(tmpdir(), "melobox-web-dist-"));
    writeFileSync(
      path.join(dist, "index.html"),
      "<!doctype html><html><body>MeloBox Workbench</body></html>\n",
    );
    mkdirSync(path.join(dist, "assets"));
    writeFileSync(path.join(dist, "assets", "app.js"), "console.log(1)");

    const config = loadConfig({
      MELOBOX_DATA_DIR: dataDir,
      MELOBOX_WEB_DIST: dist,
    });
    const workspace = openWorkspace(config, { seedDir });
    const app = createApp({ config, llm: mockLlm, workspace });

    const root = await app.request("/");
    expect(root.status).toBe(200);
    expect(await root.text()).toContain("MeloBox Workbench");
    expect(root.headers.get("content-type")).toMatch(/text\/html/);

    const asset = await app.request("/assets/app.js");
    expect(asset.status).toBe(200);
    expect(await asset.text()).toContain("console.log");

    const spa = await app.request("/sessions/abc");
    expect(spa.status).toBe(200);
    expect(await spa.text()).toContain("MeloBox Workbench");

    const missingAsset = await app.request("/assets/missing.js");
    expect(missingAsset.status).toBe(404);

    const health = await app.request("/api/health");
    expect(health.status).toBe(200);
    const body = await health.json();
    expect(body.ok).toBe(true);
    expect(body.webDist).toBe(true);
  });

  it("skips static mount when index.html missing", async () => {
    const { dataDir, seedDir } = createTestWorkspace();
    const empty = mkdtempSync(path.join(tmpdir(), "melobox-web-empty-"));
    const config = loadConfig({
      MELOBOX_DATA_DIR: dataDir,
      MELOBOX_WEB_DIST: empty,
    });
    const workspace = openWorkspace(config, { seedDir });
    const app = createApp({ config, llm: mockLlm, workspace });

    const root = await app.request("/");
    expect(root.status).toBe(404);

    const health = await app.request("/api/health");
    expect((await health.json()).webDist).toBe(false);
  });
});
