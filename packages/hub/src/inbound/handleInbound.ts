import { agentSystemPersona } from "../agents/personaCompose.js";
import { AgentsStore } from "../agents/store.js";
import { runAssistantTurn } from "../agents/runTurn.js";
import type { HubConfig } from "../config.js";
import type { SessionMode } from "../modes/prompts.js";
import type { OpenAiCompatibleClient } from "../models/openaiCompatible.js";
import { routeInbound } from "../router/route.js";
import type { RouteResult } from "../router/types.js";
import { SessionsStore } from "../sessions/store.js";
import type { Session } from "../sessions/types.js";
import type { HubWorkspace } from "../workspace.js";

export interface InboundRequest {
  content: string;
  clientId?: string;
  sessionId?: string;
  agentId?: string;
  mode?: SessionMode;
}

export interface InboundMeta {
  sessionId: string;
  agentId: string;
  route: RouteResult;
  /** 后台接会话：不抢焦点；仅标识来源。 */
  background: true;
  clientId?: string;
}

export type InboundDeps = {
  llm: OpenAiCompatibleClient;
  config: HubConfig;
  workspace: HubWorkspace;
  /** 规则未命中时的小模型。空则跳过该层，不回退到对话模型。 */
  routerModel?: string;
  /** 缺省时看 config 里的 Key。设置页保存的 Key 由网关传入。 */
  llmConfigured?: boolean;
};

export async function resolveInboundSession(
  req: InboundRequest,
  deps: InboundDeps,
): Promise<{ session: Session; route: RouteResult }> {
  if (req.sessionId) {
    const session = SessionsStore.get(req.sessionId);
    if (!session) throw new InboundError("not_found", "会话不存在");
    return {
      session,
      route: { agentId: session.agentId, reason: "session" },
    };
  }

  const llmConfigured = deps.llmConfigured ?? Boolean(deps.config.openai.apiKey);
  const routerModel = deps.routerModel?.trim();
  const route = await routeInbound({
    text: req.content,
    agentId: req.agentId,
    llm: routerModel && llmConfigured ? deps.llm : undefined,
    routerModel,
  });

  if (!AgentsStore.get(route.agentId)) {
    throw new InboundError("not_found", `Agent 不存在: ${route.agentId}`);
  }

  const session =
    SessionsStore.findActiveByAgentId(route.agentId) ??
    SessionsStore.create({
      agentId: route.agentId,
      mode: req.mode ?? "agent",
      title: "听筒会话",
    });

  return { session, route };
}

export async function* streamInboundTurn(
  req: InboundRequest,
  deps: InboundDeps,
): AsyncIterable<
  | { type: "meta"; meta: InboundMeta }
  | { type: "token"; token: string }
  | { type: "tool"; name: string; output: string }
> {
  const { session, route } = await resolveInboundSession(req, deps);
  const agent = AgentsStore.get(session.agentId);

  yield {
    type: "meta",
    meta: {
      sessionId: session.id,
      agentId: session.agentId,
      route,
      background: true,
      clientId: req.clientId,
    },
  };

  const model = agent?.model ?? deps.config.openai.model;
  const llmConfigured = deps.llmConfigured ?? Boolean(deps.config.openai.apiKey);
  for await (const event of runAssistantTurn({
    session,
    userText: req.content,
    client: deps.llm,
    model,
    persona: agentSystemPersona(agent),
    skills: deps.workspace.skills,
    skillSlugs: agent?.skills ?? [],
    wiki: deps.workspace.wiki,
    workspaceDir: deps.workspace.workspaceDir,
    scheduler: deps.workspace.scheduler,
    llmConfigured,
  })) {
    if (event.type === "tool") {
      yield { type: "tool", name: event.name, output: event.output };
      continue;
    }
    yield { type: "token", token: event.token };
  }
}

export class InboundError extends Error {
  constructor(
    readonly code: "not_found" | "validation",
    message: string,
  ) {
    super(message);
    this.name = "InboundError";
  }
}
