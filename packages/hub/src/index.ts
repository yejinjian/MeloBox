import { serve } from "@hono/node-server";
import { AgentsStore } from "./agents/store.js";
import { loadConfig } from "./config.js";
import { openDatabase } from "./db/open.js";
import { PersonalitiesStore } from "./db/personalities.js";
import { createApp } from "./gateway/app.js";
import { webDistReady } from "./gateway/webStatic.js";
import { createOpenAiCompatibleClient } from "./models/openaiCompatible.js";
import { createSchedulerRunner } from "./scheduler/runner.js";
import { SessionsStore } from "./sessions/store.js";
import { createSettingsStore } from "./settings/store.js";
import { openWorkspace } from "./workspace.js";

const config = loadConfig();
const workspace = openWorkspace(config);
openDatabase(config.dataDir);
AgentsStore.bind(config.dataDir);
const settings = createSettingsStore(config);
SessionsStore.bind(config.dataDir);

const llm = createOpenAiCompatibleClient({
  getCredentials: () => {
    const o = settings.getOpenAi();
    return { baseUrl: o.baseUrl, apiKey: o.apiKey };
  },
});

const runner = createSchedulerRunner({
  scheduler: workspace.scheduler,
  workspace,
  llm,
  model: settings.getOpenAi().model,
  llmConfigured: Boolean(settings.getOpenAi().apiKey),
  getModel: () => settings.getOpenAi().model,
  getLlmConfigured: () => Boolean(settings.getOpenAi().apiKey),
});
const app = createApp({ config, llm, workspace, settings, runner });
runner.start(1000);

serve(
  {
    fetch: app.fetch,
    hostname: config.bindHost,
    port: config.bindPort,
  },
  (info) => {
    console.log(`[melobox-hub] listening on http://${info.address}:${info.port}`);
    console.log(
      `[melobox-hub] workspace=${workspace.workspaceDir} skills=${workspace.skills.list().length} personalities=${PersonalitiesStore.listActive().length} tz=${settings.getTimezone()}`,
    );
    if (webDistReady(config.webDistDir)) {
      console.log(`[melobox-hub] web workbench at /  (dist=${config.webDistDir})`);
    } else {
      console.log(
        `[melobox-hub] web dist 未就绪（${config.webDistDir}），仅 API；可先 pnpm --filter @melobox/web build`,
      );
    }
    if (!settings.getOpenAi().apiKey) {
      console.log("[melobox-hub] API Key 未设置，会话将使用 mock 流");
    }
  },
);
