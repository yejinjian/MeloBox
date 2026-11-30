import { mkdirSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { seedPersonalitiesIfEmpty } from "./personalitySeed.js";

const SCHEMA_VERSION = 2;

let current: { dataDir: string; db: Database.Database } | undefined;

/** 打开 `{dataDir}/melobox.db`。同一目录重复调用返回已有连接。 */
export function openDatabase(dataDir: string): Database.Database {
  const resolved = path.resolve(dataDir);
  if (current?.dataDir === resolved) return current.db;

  current?.db.close();
  mkdirSync(resolved, { recursive: true });
  const db = new Database(path.join(resolved, "melobox.db"));
  db.pragma("journal_mode = WAL");
  db.pragma("busy_timeout = 5000");
  // messages.session_id 的 ON DELETE CASCADE 只在此外键开关打开时生效。
  db.pragma("foreign_keys = ON");
  migrate(db);
  seedPersonalitiesIfEmpty(db);
  current = { dataDir: resolved, db };
  return db;
}

export function currentDatabase(): Database.Database | undefined {
  return current?.db;
}

export function closeDatabase(): void {
  current?.db.close();
  current = undefined;
}

function migrate(db: Database.Database): void {
  const version = Number(db.pragma("user_version", { simple: true }));
  if (version >= SCHEMA_VERSION) return;

  if (version < 1) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS personalities (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        traits TEXT NOT NULL,
        speaking_style TEXT NOT NULL,
        is_builtin INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);
  }

  if (version < 2) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        agent_id TEXT NOT NULL,
        mode TEXT NOT NULL,
        title TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        use_custom_config INTEGER NOT NULL DEFAULT 0,
        model TEXT,
        workspace_subdir TEXT
      );

      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS messages_session_created ON messages(session_id, created_at);
    `);
  }

  db.pragma(`user_version = ${SCHEMA_VERSION}`);
}
