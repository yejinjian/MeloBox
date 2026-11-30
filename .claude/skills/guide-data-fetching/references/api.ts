import { API_PATHS, healthResponseSchema } from "@cocoTrack/shared";
import { api } from "../lib/http";

export function getHealth() {
  return api.jsonWithSchema(healthResponseSchema, API_PATHS.health);
}
