import { randomUUID } from "node:crypto";
import type Database from "better-sqlite3";
import { currentDatabase, openDatabase } from "../db/open.js";
import { migrateSessionsFromJson } from "../db/sessions.js";
import type { SessionMode } from "../modes/prompts.js";
import type { ChatMessage, MessageRole, Session, SessionSummary } from "./types.js";

const DEFAULT_AGENT_ID = "family-helper";

const SESSION_COLUMNS =
  "id, agent_id, mode, title, created_at, updated_at, use_custom_config, model, workspace_subdir";

type SessionRow = {
  id: string;
  agent_id: string;
  mode: string;
  title: string;
  created_at: string;
  updated_at: string;
  use_custom_config: number;
  model: string | null;
  workspace_subdir: string | null;
};

type MessageRow = {
  id: string;
  role: string;
  content: string;
  created_at: string;
};

export const SessionsStore = {
  bind(dataDir: string): void {
    const db = openDatabase(dataDir);
    migrateSessionsFromJson(db, dataDir);
  },

  /** 变更已经写入 SQLite。 */
  persist(): void {},

  create(input?: { mode?: SessionMode; agentId?: string; title?: string }): Session {
    const db = requireDb();
    const now = new Date().toISOString();
    const id = randomUUID();
    db.prepare(
      `INSERT INTO sessions (
        id, agent_id, mode, title, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      input?.agentId ?? DEFAULT_AGENT_ID,
      input?.mode ?? "agent",
      input?.title ?? "新会话",
      now,
      now,
    );
    const created = this.get(id);
    if (!created) throw new Error("会话写入后无法读取");
    return created;
  },

  list(): SessionSummary[] {
    const db = requireDb();
    const rows = db
      .prepare(
        `SELECT ${SESSION_COLUMNS},
                (SELECT COUNT(*) FROM messages WHERE messages.session_id = sessions.id) AS message_count
         FROM sessions
         ORDER BY updated_at DESC`,
      )
      .all() as Array<SessionRow & { message_count: number }>;
    return rows.map((row) => ({
      id: row.id,
      agentId: row.agent_id,
      mode: row.mode as SessionMode,
      title: row.title,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      messageCount: row.message_count,
    }));
  },

  get(id: string): Session | undefined {
    const db = currentDatabase();
    if (!db) return undefined;
    const row = getRow(db, id);
    if (!row) return undefined;
    return toSession(row, loadMessages(db, id));
  },

  /** 该 Agent 最近活跃会话，供「后台接会话」resume。 */
  findActiveByAgentId(agentId: string): Session | undefined {
    const db = requireDb();
    const row = db
      .prepare("SELECT id FROM sessions WHERE agent_id = ? ORDER BY updated_at DESC LIMIT 1")
      .get(agentId) as { id: string } | undefined;
    return row ? this.get(row.id) : undefined;
  },

  setMode(id: string, mode: SessionMode): Session | undefined {
    const db = requireDb();
    if (!getRow(db, id)) return undefined;
    db.prepare("UPDATE sessions SET mode = ?, updated_at = ? WHERE id = ?").run(
      mode,
      new Date().toISOString(),
      id,
    );
    return this.get(id);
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
    const db = requireDb();
    const row = getRow(db, id);
    if (!row) return undefined;
    const current = toSession(row, []);
    const title = patch.title !== undefined ? patch.title.trim() || current.title : current.title;
    const useCustomConfig =
      patch.useCustomConfig !== undefined ? patch.useCustomConfig : Boolean(current.useCustomConfig);
    const model = patch.model !== undefined ? patch.model.trim() || null : (current.model ?? null);
    const workspaceSubdir =
      patch.workspaceSubdir !== undefined
        ? patch.workspaceSubdir.trim() || null
        : (current.workspaceSubdir ?? null);

    db.prepare(
      `UPDATE sessions
       SET title = ?, updated_at = ?, use_custom_config = ?, model = ?, workspace_subdir = ?
       WHERE id = ?`,
    ).run(title, new Date().toISOString(), useCustomConfig ? 1 : 0, model, workspaceSubdir, id);
    return this.get(id);
  },

  appendMessage(
    id: string,
    message: Omit<ChatMessage, "id" | "createdAt"> & { id?: string; createdAt?: string },
  ): ChatMessage | undefined {
    const db = requireDb();
    const row = getRow(db, id);
    if (!row) return undefined;
    const full: ChatMessage = {
      id: message.id ?? randomUUID(),
      role: message.role,
      content: message.content,
      createdAt: message.createdAt ?? new Date().toISOString(),
    };
    const title =
      row.title === "新会话" && full.role === "user" ? full.content.slice(0, 32) || "新会话" : row.title;
    db.transaction(() => {
      db.prepare(
        "INSERT INTO messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)",
      ).run(full.id, id, full.role, full.content, full.createdAt);
      db.prepare("UPDATE sessions SET title = ?, updated_at = ? WHERE id = ?").run(
        title,
        full.createdAt,
        id,
      );
    })();
    return full;
  },

  clear(): void {
    const db = currentDatabase();
    if (!db) return;
    db.exec("DELETE FROM sessions");
  },
};

function requireDb(): Database.Database {
  const db = currentDatabase();
  if (!db) throw new Error("会话库未打开");
  return db;
}

function getRow(db: Database.Database, id: string): SessionRow | undefined {
  return db.prepare(`SELECT ${SESSION_COLUMNS} FROM sessions WHERE id = ?`).get(id) as
    | SessionRow
    | undefined;
}

function loadMessages(db: Database.Database, sessionId: string): ChatMessage[] {
  const rows = db
    .prepare(
      `SELECT id, role, content, created_at
       FROM messages
       WHERE session_id = ?
       ORDER BY created_at ASC, rowid ASC`,
    )
    .all(sessionId) as MessageRow[];
  return rows.map((row) => ({
    id: row.id,
    role: row.role as MessageRole,
    content: row.content,
    createdAt: row.created_at,
  }));
}

function toSession(row: SessionRow, messages: ChatMessage[]): Session {
  const session: Session = {
    id: row.id,
    agentId: row.agent_id,
    mode: row.mode as SessionMode,
    title: row.title,
    messages,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  if (row.use_custom_config === 1) session.useCustomConfig = true;
  if (row.model) session.model = row.model;
  if (row.workspace_subdir) session.workspaceSubdir = row.workspace_subdir;
  return session;
}
