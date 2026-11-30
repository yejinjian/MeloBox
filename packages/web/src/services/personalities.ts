import { PersonalitiesApi } from "@/api/personalities";
import type { Personality } from "@/dto/sessions";

export const PersonalitiesService = {
  async list(): Promise<Personality[]> {
    return (await PersonalitiesApi.list()).items;
  },
};
