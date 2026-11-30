import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { closeDatabase, currentDatabase } from "../../src/db/open.js";
import { SessionsStore } from "../../src/sessions/store.js";

const legacy = {
  items: [
    {
      id: "s-1",
      agentId: "family-notes",
      mode: "agent",
      title: "买菜",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-02T00:00:00.000Z",
      useCustomConfig: true,
      model: "demo-model",
      workspaceSubdir: "notes",
      messages: [
        {
          id: "m-2",
          role: "assistant",
          content: "好",
          createdAt: "2026-01-01T00:00:02.000Z",
        },
        {
          id: "m-1",
          role: "user",
          content: "记一下牛奶",
          createdAt: "2026-01-01T00:00:01.000Z",
        },
      ],
    },
    {
      id: "s-2",
      agentId: "family-helper",
      mode: "chat",
      title: "闲聊",
      createdAt: "2026-01-03T00:00:00.000Z",
      updatedAt: "2026-01-03T00:00:00.000Z",
      messages: [
        {
          id: "m-3",
          role: "user",
          content: "你好",
          createdAt: "2026-01-03T00:00:01.000Z",
        },
      ],
    },
  ],
};

describe("sessions json migration", () => {
  afterEach(() => {
    SessionsStore.clear();
    closeDatabase();
  });

  it("imports sessions.json once and keeps messages", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-sessions-migrate-"));
    const file = path.join(dataDir, "sessions.json");
    writeFileSync(file, JSON.stringify(legacy));

    SessionsStore.bind(dataDir);

    expect(existsSync(file)).toBe(false);
    expect(existsSync(`${file}.migrated`)).toBe(true);

    const notes = SessionsStore.get("s-1");
    expect(notes).toMatchObject({
      agentId: "family-notes",
      mode: "agent",
      title: "买菜",
      useCustomConfig: true,
      model: "demo-model",
      workspaceSubdir: "notes",
    });
    expect(notes?.messages.map((message) => message.id)).toEqual(["m-1", "m-2"]);
    expect(notes?.messages[0]).toMatchObject({ role: "user", content: "记一下牛奶" });
    expect(notes?.messages[1]).toMatchObject({ role: "assistant", content: "好" });
    expect(SessionsStore.get("s-2")?.useCustomConfig).toBeUndefined();

    expect(SessionsStore.list().map((item) => [item.id, item.messageCount])).toEqual([
      ["s-2", 1],
      ["s-1", 2],
    ]);
    expect(countRows("sessions")).toBe(2);
    expect(countRows("messages")).toBe(3);

    closeDatabase();
    SessionsStore.bind(dataDir);
    expect(countRows("sessions")).toBe(2);
    expect(countRows("messages")).toBe(3);
    expect(SessionsStore.get("s-1")?.messages).toHaveLength(2);

    writeFileSync(
      file,
      JSON.stringify({
        items: [
          {
            id: "s-3",
            agentId: "family-helper",
            mode: "agent",
            title: "不该进来",
            createdAt: "2026-02-01T00:00:00.000Z",
            updatedAt: "2026-02-01T00:00:00.000Z",
            messages: [
              {
                id: "m-9",
                role: "user",
                content: "重复",
                createdAt: "2026-02-01T00:00:01.000Z",
              },
            ],
          },
        ],
      }),
    );
    closeDatabase();
    SessionsStore.bind(dataDir);
    expect(SessionsStore.get("s-3")).toBeUndefined();
    expect(countRows("sessions")).toBe(2);
    expect(countRows("messages")).toBe(3);
    expect(existsSync(file)).toBe(true);
  });

  it("leaves sessions.json in place when a session cannot be read", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-sessions-bad-"));
    const file = path.join(dataDir, "sessions.json");
    writeFileSync(file, JSON.stringify({ items: [{ id: "only-id" }] }));

    SessionsStore.bind(dataDir);

    expect(existsSync(file)).toBe(true);
    expect(existsSync(`${file}.migrated`)).toBe(false);
    expect(countRows("sessions")).toBe(0);
  });
});

function countRows(table: "sessions" | "messages"): number {
  const db = currentDatabase();
  if (!db) throw new Error("会话库未打开");
  const row = db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number };
  return row.n;
}
