import {
  HealthSchema,
  SessionListSchema,
  SessionSchema,
  UsageResponseSchema,
  type Health,
  type Session,
  type SessionMode,
  type UsageResponse,
} from "@/dto/sessions";
import { getJson, patchJson, postJson, postSse } from "@/lib/http";
import { ApiPaths } from "@/paths";

export const SessionsApi = {
  health(): Promise<Health> {
    return getJson(ApiPaths.health, HealthSchema);
  },

  usage(): Promise<UsageResponse> {
    return getJson(ApiPaths.usage, UsageResponseSchema);
  },

  list() {
    return getJson(ApiPaths.sessions, SessionListSchema);
  },

  create(input?: { mode?: SessionMode; title?: string }): Promise<Session> {
    return postJson(ApiPaths.sessions, input ?? {}, SessionSchema);
  },

  get(id: string): Promise<Session> {
    return getJson(ApiPaths.session(id), SessionSchema);
  },

  setMode(id: string, mode: SessionMode): Promise<Session> {
    return patchJson(ApiPaths.session(id), { mode }, SessionSchema);
  },

  patch(
    id: string,
    body: {
      mode?: SessionMode;
      useCustomConfig?: boolean;
      model?: string;
      workspaceSubdir?: string;
      title?: string;
    },
  ): Promise<Session> {
    return patchJson(ApiPaths.session(id), body, SessionSchema);
  },

  streamMessage(
    id: string,
    content: string,
    onEvent: (event: string, data: string) => void,
  ): Promise<void> {
    return postSse(ApiPaths.sessionMessages(id), { content }, onEvent);
  },
};
