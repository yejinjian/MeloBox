import { PersonalityListSchema, type Personality } from "@/dto/sessions";
import { getJson } from "@/lib/http";
import { ApiPaths } from "@/paths";

export const PersonalitiesApi = {
  list(): Promise<{ items: Personality[] }> {
    return getJson(ApiPaths.personalities, PersonalityListSchema);
  },
};
