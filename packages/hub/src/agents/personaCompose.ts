import type { AgentDef } from "./types.js";
import { CUSTOM_PERSONALITY_ID, PersonalitiesStore } from "../db/personalities.js";

export const FALLBACK_PERSONALITY_PROMPT = "默认风格: 专业、友好、简洁。";

/** 家庭三个内置 Agent 的默认性格。其余 Agent 用 gentle。 */
export function defaultAgentPersonality(agentId: string): string {
  if (agentId === "family-helper") return "cute";
  if (agentId === "family-notes") return "blunt";
  if (agentId === "family-weather") return "chatty";
  return "gentle";
}

export function getPersonalityPrompt(personalityId: string, customText = ""): string {
  if (personalityId === CUSTOM_PERSONALITY_ID) {
    const text = customText.trim();
    return text ? `自定义性格: ${text}` : FALLBACK_PERSONALITY_PROMPT;
  }
  const personality = PersonalitiesStore.get(personalityId);
  if (!personality?.isActive) return FALLBACK_PERSONALITY_PROMPT;
  return [
    `性格: ${personality.name}`,
    `描述: ${personality.description}`,
    `特征: ${personality.traits.join(", ")}`,
    `说话风格: ${personality.speakingStyle}`,
  ].join("\n");
}

export function composeAgentSystemPersona(
  persona: string,
  personalityId: string,
  custom?: string,
): string {
  return `${persona.trim()}\n\n## Personality\n${getPersonalityPrompt(personalityId, custom ?? "")}`;
}

export function agentSystemPersona(
  agent: Pick<AgentDef, "persona" | "personalityId" | "customPersonality"> | undefined,
): string | undefined {
  if (!agent) return undefined;
  return composeAgentSystemPersona(agent.persona, agent.personalityId, agent.customPersonality);
}
