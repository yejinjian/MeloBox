import Database from "better-sqlite3";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { closeDatabase, openDatabase } from "../../src/db/open.js";

describe("melobox.db schema", () => {
  afterEach(() => {
    closeDatabase();
  });

  it("opens a fresh database at user_version 2", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-schema-"));
    const db = openDatabase(dataDir);

    expect(Number(db.pragma("user_version", { simple: true }))).toBe(2);
    expect(Number(db.pragma("foreign_keys", { simple: true }))).toBe(1);
    expect(tableNames(db)).toEqual(expect.arrayContaining(["personalities", "sessions", "messages"]));
    expect(columnNames(db, "sessions")).toEqual([
      "id",
      "agent_id",
      "mode",
      "title",
      "created_at",
      "updated_at",
      "use_custom_config",
      "model",
      "workspace_subdir",
    ]);
    expect(columnNames(db, "messages")).toEqual([
      "id",
      "session_id",
      "role",
      "content",
      "created_at",
    ]);
    const foreignKeys = db.prepare("PRAGMA foreign_key_list(messages)").all() as Array<{
      table: string;
      from: string;
      on_delete: string;
    }>;
    expect(foreignKeys).toEqual([
      expect.objectContaining({ table: "sessions", from: "session_id", on_delete: "CASCADE" }),
    ]);
    expect(
      db.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND name = ?").get(
        "messages_session_created",
      ),
    ).toBeTruthy();
  });

  it("upgrades a version 1 database and keeps personality rows", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-schema-v1-"));
    const raw = new Database(path.join(dataDir, "melobox.db"));
    raw.exec(`
      CREATE TABLE personalities (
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
    raw
      .prepare(
        `INSERT INTO personalities (
          id, name, description, traits, speaking_style, is_builtin, is_active, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, 0, 1, ?, ?)`,
      )
      .run("keep-me", "留下", "旧行", "[]", "短", "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    raw.pragma("user_version = 1");
    raw.close();

    const db = openDatabase(dataDir);
    expect(Number(db.pragma("user_version", { simple: true }))).toBe(2);
    expect(db.prepare("SELECT name FROM personalities WHERE id = ?").get("keep-me")).toMatchObject({
      name: "留下",
    });
    expect(db.prepare("SELECT COUNT(*) AS n FROM personalities").get()).toEqual({ n: 1 });
    expect(tableNames(db)).toEqual(expect.arrayContaining(["sessions", "messages"]));
  });
});

function tableNames(db: Database.Database): string[] {
  const rows = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
    .all() as Array<{ name: string }>;
  return rows.map((row) => row.name);
}

function columnNames(db: Database.Database, table: string): string[] {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  return rows.map((row) => row.name);
}
