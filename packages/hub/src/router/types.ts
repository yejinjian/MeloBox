export type RouteReason = "explicit" | "session" | "rule" | "llm" | "default";

export interface RouteResult {
  agentId: string;
  reason: RouteReason;
  detail?: string;
}

export interface RouterRule {
  id: string;
  agentId: string;
  /** 任意关键词命中即可。 */
  keywords: string[];
}
