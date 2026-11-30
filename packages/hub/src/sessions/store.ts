import { randomUUID } from "node:crypto";
import type { SessionMode } from "../modes/prompts.js";
import { loadSessions, saveSessions } from "./persist.js";
import type { ChatMessage, Session, SessionSummary } from "./types.js";

const DEFAULT_AGENT_ID = "family-helper";

export const SessionsStore = {
  _sessions: new Map<string, Session>(),
  _dataDir: undefined as string | undefined,

  bind(dataDir: string): void {
    this._dataDir = dataDir;
    this._sessions.clear();
    for (const session of loadSessions(dataDir)) {
      this._sessions.set(session.id, session);
    }
  },

  persist(): void {
    if (!this._dataDir) return;
    saveSessions(this._dataDir, [...this._sessions.values()]);
  },

  create(input?: { mode?: SessionMode; agentId?: string; title?: string }): Session {
    const now = new Date().toISOString();
    const session: Session = {
      id: randomUUID(),
      agentId: input?.agentId ?? DEFAULT_AGENT_ID,
      mode: input?.mode ?? "agent",
      title: input?.title ?? "新会话",
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    this._sessions.set(session.id, session);
    this.persist();
    return session;
  },

  list(): SessionSummary[] {
    return [...this._sessions.values()]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map(toSummary);
  },

  get(id: string): Session | undefined {
    return this._sessions.get(id);
  },

  /** 该 Agent 最近活跃会话，供「后台接会话」resume。 */
  findActiveByAgentId(agentId: string): Session | undefined {
    return [...this._sessions.values()]
      .filter((s) => s.agentId === agentId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  },

  setMode(id: string, mode: SessionMode): Session | undefined {
    const session = this._sessions.get(id);
    if (!session) return undefined;
    session.mode = mode;
    session.updatedAt = new Date().toISOString();
    this.persist();
    return session;
  },

  patch(
    id: string,
    patch: {
      useCustomConfig?: boolean;
      model?: string;
      workspaceSubdir?: string;
      title?: string;
    },
  ): Session | undefined {
    const session = this._sessions.get(id);
    if (!session) return undefined;
    if (patch.useCustomConfig !== undefined) session.useCustomConfig = patch.useCustomConfig;
    if (patch.model !== undefined) session.model = patch.model.trim() || undefined;
    if (patch.workspaceSubdir !== undefined) {
      session.workspaceSubdir = patch.workspaceSubdir.trim() || undefined;
    }
    if (patch.title !== undefined) session.title = patch.title.trim() || session.title;
    session.updatedAt = new Date().toISOString();
    this.persist();
    return session;
  },

  appendMessage(
    id: string,
    message: Omit<ChatMessage, "id" | "createdAt"> & { id?: string; createdAt?: string },
  ): ChatMessage | undefined {
    const session = this._sessions.get(id);
    if (!session) return undefined;
    const full: ChatMessage = {
      id: message.id ?? randomUUID(),
      role: message.role,
      content: message.content,
      createdAt: message.createdAt ?? new Date().toISOString(),
    };
    session.messages.push(full);
    session.updatedAt = full.createdAt;
    if (session.title === "新会话" && full.role === "user") {
      session.title = full.content.slice(0, 32) || "新会话";
    }
    this.persist();
    return full;
  },

  clear(): void {
    this._sessions.clear();
    this.persist();
  },
};

function toSummary(session: Session): SessionSummary {
  return {
    id: session.id,
    agentId: session.agentId,
    mode: session.mode,
    title: session.title,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    messageCount: session.messages.length,
  };
}
