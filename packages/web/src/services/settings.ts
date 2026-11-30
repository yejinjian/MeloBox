import { SettingsApi } from "@/api/settings";
import type { Settings } from "@/dto/sessions";

export const SettingsService = {
  get(): Promise<Settings> {
    return SettingsApi.get();
  },

  save(input: {
    timezone?: string;
    openai?: { baseUrl?: string; apiKey?: string; model?: string; routerModel?: string };
    persona?: { name?: string; text?: string };
  }): Promise<Settings> {
    return SettingsApi.update(input);
  },
};
