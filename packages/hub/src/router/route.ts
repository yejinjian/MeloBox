import { AgentsStore } from "../agents/store.js";
import type { OpenAiCompatibleClient } from "../models/openaiCompatible.js";
import type { RouteResult, RouterRule } from "./types.js";

export interface RouteInput {
  text: string;
  /** 显式指定时跳过规则/小模型。 */
  agentId?: string;
  extraRules?: RouterRule[];
  llm?: OpenAiCompatibleClient;
  routerModel?: string;
}

/** 规则 →（可选）小模型 → 默认 Agent。 */
export async function routeInbound(input: RouteInput): Promise<RouteResult> {
  if (input.agentId) {
    if (!AgentsStore.get(input.agentId)) {
      return {
        agentId: AgentsStore.getDefaultId(),
        reason: "default",
        detail: `未知 agentId=${input.agentId}，回退默认`,
      };
    }
    return { agentId: input.agentId, reason: "explicit" };
  }

  const text = input.text.trim();
  const normalized = text.toLowerCase();

  const ruleHit = matchRules(normalized, input.extraRules ?? []);
  if (ruleHit) return ruleHit;

  const agentHit = matchAgentAliasesAndKeywords(normalized);
  if (agentHit) return agentHit;

  const routerModel = input.routerModel?.trim();
  if (input.llm && routerModel) {
    const llmHit = await tryLlmRoute(input.llm, routerModel, text);
    if (llmHit) return llmHit;
  }

  return { agentId: AgentsStore.getDefaultId(), reason: "default" };
}

function matchRules(normalized: string, rules: RouterRule[]): RouteResult | null {
  for (const rule of rules) {
    if (!AgentsStore.get(rule.agentId)) continue;
    for (const kw of rule.keywords) {
      if (kw && normalized.includes(kw.toLowerCase())) {
        return { agentId: rule.agentId, reason: "rule", detail: `rule:${rule.id}` };
      }
    }
  }
  return null;
}

function matchAgentAliasesAndKeywords(normalized: string): RouteResult | null {
  // 多 Agent 关键词/别名重叠时取最长命中，避免「记笔记」被先扫到的「笔记」抢走
  const aliasHit = pickLongestMatch(normalized, (agent) => agent.aliases);
  if (aliasHit) {
    return { agentId: aliasHit.agentId, reason: "rule", detail: `alias:${aliasHit.term}` };
  }
  const keywordHit = pickLongestMatch(normalized, (agent) => agent.keywords);
  if (keywordHit) {
    return {
      agentId: keywordHit.agentId,
      reason: "rule",
      detail: `keyword:${keywordHit.term}`,
    };
  }
  return null;
}

function pickLongestMatch(
  normalized: string,
  termsOf: (agent: ReturnType<typeof AgentsStore.list>[number]) => readonly string[],
): { agentId: string; term: string } | null {
  let best: { agentId: string; term: string } | null = null;
  for (const agent of AgentsStore.list()) {
    for (const raw of termsOf(agent)) {
      if (!raw) continue;
      const term = raw.toLowerCase();
      if (!normalized.includes(term)) continue;
      if (!best || term.length > best.term.length) {
        best = { agentId: agent.id, term: raw };
      }
    }
  }
  return best;
}

async function tryLlmRoute(
  llm: OpenAiCompatibleClient,
  model: string,
  text: string,
): Promise<RouteResult | null> {
  const ids = AgentsStore.list()
    .map((a) => a.id)
    .join(", ");
  const prompt = `你是家庭中枢路由器。只输出一个 agentId，不要解释。候选: ${ids}。用户说: ${text}`;

  let raw = "";
  try {
    for await (const token of llm.streamChat({
      model,
      messages: [
        { role: "system", content: "只输出 agentId。" },
        { role: "user", content: prompt },
      ],
    })) {
      raw += token;
    }
  } catch {
    return null;
  }

  const picked = raw.trim().split(/\s+/)[0]?.replace(/[^a-z0-9_-]/gi, "");
  if (picked && AgentsStore.get(picked)) {
    return { agentId: picked, reason: "llm", detail: raw.trim().slice(0, 80) };
  }
  return null;
}
