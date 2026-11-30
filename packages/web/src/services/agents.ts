import { AgentsApi, type AgentWrite } from "@/api/agents";
import type { Agent } from "@/dto/sessions";

export const AgentsService = {
  list(): Promise<{ defaultAgentId: string; items: Agent[] }> {
    return AgentsApi.list();
  },

  create(input: AgentWrite): Promise<Agent> {
    return AgentsApi.create(input);
  },

  update(id: string, input: Partial<AgentWrite>): Promise<Agent> {
    return AgentsApi.update(id, input);
  },

  async setDefault(id: string): Promise<string> {
    return (await AgentsApi.setDefault(id)).defaultAgentId;
  },
};
