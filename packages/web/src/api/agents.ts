import {
  AgentDefaultSchema,
  AgentListSchema,
  AgentSchema,
  type Agent,
} from "@/dto/sessions";
import { getJson, patchJson, postJson } from "@/lib/http";
import { ApiPaths } from "@/paths";

export type AgentWrite = {
  name: string;
  persona: string;
  keywords?: string[];
  aliases?: string[];
  skills?: string[];
  personalityId?: string;
  customPersonality?: string;
  model?: string;
};

export const AgentsApi = {
  list() {
    return getJson(ApiPaths.agents, AgentListSchema);
  },

  create(body: AgentWrite): Promise<Agent> {
    return postJson(ApiPaths.agents, body, AgentSchema);
  },

  update(id: string, body: Partial<AgentWrite>): Promise<Agent> {
    return patchJson(ApiPaths.agent(id), body, AgentSchema);
  },

  setDefault(id: string): Promise<{ defaultAgentId: string }> {
    return postJson(ApiPaths.agentDefault(id), {}, AgentDefaultSchema);
  },
};
