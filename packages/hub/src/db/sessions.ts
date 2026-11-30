import { existsSync, readFileSync, renameSync } from "node:fs";
import path from "node:path";
import type Database from "better-sqlite3";

type ImportedMessage = {
  id: string;
  role: string;
  content: string;
  createdAt: string;
};

type ImportedSession = {
  id: string;
  agentId: string;
  mode: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  useCustomConfig: boolean;
  model: string | null;
  workspaceSubdir: string | null;
  messages: ImportedMessage[];
};

/**
 * sessions 表为空且 sessions.json 可读时导入，然后把文件改名为 sessions.json.migrated。
 * 导入在一个事务里。失败会回滚并留下原文件，下次 bind 重试。
 * 表里已有行时跳过，重复 bind 不会插入第二份。
 */
export function migrateSessionsFromJson(db: Database.Database, dataDir: string): void {
  const file = path.join(path.resolve(dataDir), "sessions.json");
  if (!existsSync(file)) return;

  const existing = db.prepare("SELECT COUNT(*) AS n FROM sessions").get() as { n: number };
  if (existing.n > 0) return;

  const items = readSessionItems(file);
  if (!items) return;

  const insertSession = db.prepare(
    `INSERT INTO sessions (
      id, agent_id, mode, title, created_at, updated_at, use_custom_config, model, workspace_subdir
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insertMessage = db.prepare(
    `INSERT INTO messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)`,
  );

  const write = db.transaction((sessions: ImportedSession[]) => {
    for (const session of sessions) {
      insertSession.run(
        session.id,
        session.agentId,
        session.mode,
        session.title,
        session.createdAt,
        session.updatedAt,
        session.useCustomConfig ? 1 : 0,
        session.model,
        session.workspaceSubdir,
      );
      for (const message of session.messages) {
        insertMessage.run(message.id, session.id, message.role, message.content, message.createdAt);
      }
    }
  });
  write(items);

  const archived = `${file}.migrated`;
  if (!existsSync(archived)) renameSync(file, archived);
}

function readSessionItems(file: string): ImportedSession[] | undefined {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return undefined;
  }
  if (!isRecord(raw) || !Array.isArray(raw.items)) return undefined;

  const sessions: ImportedSession[] = [];
  for (const item of raw.items) {
    const session = parseSession(item);
    if (!session) return undefined;
    sessions.push(session);
  }
  return sessions;
}

function parseSession(value: unknown): ImportedSession | undefined {
  if (!value || typeof value !== "object") return undefined;
  const row = value as Record<string, unknown>;
  if (!isText(row.id) || !isText(row.agentId) || !isText(row.mode) || !isText(row.title)) {
    return undefined;
  }
  if (!isText(row.createdAt) || !isText(row.updatedAt)) return undefined;
  const messages = parseMessages(row.messages);
  if (!messages) return undefined;
  return {
    id: row.id,
    agentId: row.agentId,
    mode: row.mode,
    title: row.title,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    useCustomConfig: row.useCustomConfig === true,
    model: optionalText(row.model),
    workspaceSubdir: optionalText(row.workspaceSubdir),
    messages,
  };
}

function parseMessages(value: unknown): ImportedMessage[] | undefined {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return undefined;
  const messages: ImportedMessage[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return undefined;
    const row = item as Record<string, unknown>;
    if (!isText(row.id) || !isText(row.role) || !isText(row.content) || !isText(row.createdAt)) {
      return undefined;
    }
    messages.push({ id: row.id, role: row.role, content: row.content, createdAt: row.createdAt });
  }
  return messages;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isText(value: unknown): value is string {
  return typeof value === "string";
}

function optionalText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
}
