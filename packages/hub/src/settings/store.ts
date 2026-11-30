import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { AgentsStore } from "../agents/store.js";
import type { HubConfig } from "../config.js";

const FileSchema = z.object({
  timezone: z.string().optional(),
  openai: z
    .object({
      baseUrl: z.string().url().optional(),
      apiKey: z.string().optional(),
      model: z.string().optional(),
      routerModel: z.string().optional(),
    })
    .optional(),
  persona: z
    .object({
      agentId: z.string().optional(),
      name: z.string().optional(),
      text: z.string().optional(),
    })
    .optional(),
});

export type SettingsPublic = {
  timezone: string;
  dataDir: string;
  openai: {
    baseUrl: string;
    model: string;
    /** 规则未命中时使用。空字符串表示不走小模型。 */
    routerModel: string;
    apiKeyConfigured: boolean;
    apiKeySuffix?: string;
  };
  persona: {
    agentId: string;
    name: string;
    text: string;
  };
};

export type SettingsPatch = {
  timezone?: string;
  openai?: {
    baseUrl?: string;
    apiKey?: string;
    model?: string;
    routerModel?: string;
  };
  persona?: {
    name?: string;
    text?: string;
  };
};

export function createSettingsStore(config: HubConfig) {
  const filePath = path.join(path.resolve(config.dataDir), "settings.json");
  mkdirSync(path.dirname(filePath), { recursive: true });

  let timezone = config.timezone;
  let openai = {
    baseUrl: config.openai.baseUrl,
    apiKey: config.openai.apiKey,
    model: config.openai.model,
    routerModel: config.openai.routerModel ?? "",
  };

  if (existsSync(filePath)) {
    try {
      const parsed = FileSchema.parse(JSON.parse(readFileSync(filePath, "utf8")));
      if (parsed.timezone) timezone = parsed.timezone;
      if (parsed.openai) {
        openai = {
          baseUrl: parsed.openai.baseUrl ?? openai.baseUrl,
          apiKey: parsed.openai.apiKey ?? openai.apiKey,
          model: parsed.openai.model ?? openai.model,
          routerModel: parsed.openai.routerModel ?? openai.routerModel,
        };
      }
      if (parsed.persona?.text || parsed.persona?.name) {
        const id = parsed.persona.agentId ?? AgentsStore.getDefaultId();
        AgentsStore.update(id, {
          name: parsed.persona.name,
          persona: parsed.persona.text,
        });
      }
    } catch (err) {
      console.warn("[settings] load failed", err);
    }
  }

  function persist(): void {
    const defaultId = AgentsStore.getDefaultId();
    const agent = AgentsStore.get(defaultId);
    writeFileSync(
      filePath,
      JSON.stringify(
        {
          timezone,
          openai: {
            baseUrl: openai.baseUrl,
            apiKey: openai.apiKey,
            model: openai.model,
            routerModel: openai.routerModel,
          },
          persona: {
            agentId: defaultId,
            name: agent?.name,
            text: agent?.persona,
          },
        },
        null,
        2,
      ),
      "utf8",
    );
  }

  return {
    filePath,
    getOpenAi: () => ({ ...openai }),
    getTimezone: () => timezone,
    getPublic(): SettingsPublic {
      const agent = AgentsStore.get(AgentsStore.getDefaultId());
      const key = openai.apiKey?.trim();
      return {
        timezone,
        dataDir: path.resolve(config.dataDir),
        openai: {
          baseUrl: openai.baseUrl,
          model: openai.model,
          routerModel: openai.routerModel,
          apiKeyConfigured: Boolean(key),
          apiKeySuffix: key && key.length > 4 ? key.slice(-4) : undefined,
        },
        persona: {
          agentId: AgentsStore.getDefaultId(),
          name: agent?.name ?? "小盒",
          text: agent?.persona ?? "",
        },
      };
    },
    update(patch: SettingsPatch): SettingsPublic {
      if (patch.timezone?.trim()) timezone = patch.timezone.trim();
      if (patch.openai) {
        if (patch.openai.baseUrl?.trim()) openai.baseUrl = patch.openai.baseUrl.trim();
        if (patch.openai.model?.trim()) openai.model = patch.openai.model.trim();
        if (patch.openai.routerModel !== undefined) {
          openai.routerModel = patch.openai.routerModel.trim();
        }
        if (patch.openai.apiKey !== undefined) {
          const next = patch.openai.apiKey.trim();
          openai.apiKey = next || undefined;
        }
      }
      if (patch.persona) {
        AgentsStore.update(AgentsStore.getDefaultId(), {
          name: patch.persona.name,
          persona: patch.persona.text,
        });
      }
      persist();
      return this.getPublic();
    },
  };
}

export type SettingsStore = ReturnType<typeof createSettingsStore>;
