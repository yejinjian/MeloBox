import { SettingsSchema, type Settings } from "@/dto/sessions";
import { getJson, patchJson } from "@/lib/http";
import { ApiPaths } from "@/paths";

export const SettingsApi = {
  get(): Promise<Settings> {
    return getJson(ApiPaths.settings, SettingsSchema);
  },

  update(body: {
    timezone?: string;
    openai?: { baseUrl?: string; apiKey?: string; model?: string; routerModel?: string };
    persona?: { name?: string; text?: string };
  }): Promise<Settings> {
    return patchJson(ApiPaths.settings, body, SettingsSchema);
  },
};
