import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { closeDatabase, currentDatabase } from "../../src/db/open.js";
import { SessionsStore } from "../../src/sessions/store.js";
import { openTestDatabase } from "../helpers/workspace.js";

describe("SessionsStore", () => {
  beforeEach(() => {
    openTestDatabase();
  });

  afterEach(() => {
    SessionsStore.clear();
    closeDatabase();
  });

  it("creates a session with default agent mode", () => {
    const session = SessionsStore.create();
    expect(session.mode).toBe("agent");
    expect(session.agentId).toBe("family-helper");
    expect(SessionsStore.list()).toHaveLength(1);
  });

  it("updates mode and appends messages", () => {
    const session = SessionsStore.create({ mode: "chat" });
    const updated = SessionsStore.setMode(session.id, "agent");
    expect(updated?.mode).toBe("agent");

    SessionsStore.appendMessage(session.id, { role: "user", content: "设个明天早上的闹钟" });
    const loaded = SessionsStore.get(session.id);
    expect(loaded?.messages).toHaveLength(1);
    expect(loaded?.title).toContain("闹钟");
  });

  it("returns messages in created_at order and clear removes them", () => {
    const session = SessionsStore.create({ title: "排序" });
    SessionsStore.appendMessage(session.id, {
      role: "assistant",
      content: "后写但更早",
      createdAt: "2026-01-01T00:00:02.000Z",
    });
    SessionsStore.appendMessage(session.id, {
      role: "user",
      content: "先发生",
      createdAt: "2026-01-01T00:00:01.000Z",
    });

    expect(SessionsStore.get(session.id)?.messages.map((message) => message.content)).toEqual([
      "先发生",
      "后写但更早",
    ]);

    SessionsStore.clear();
    expect(SessionsStore.list()).toEqual([]);
    const db = currentDatabase();
    expect(db?.prepare("SELECT COUNT(*) AS n FROM messages").get()).toEqual({ n: 0 });
    expect(db?.prepare("SELECT COUNT(*) AS n FROM sessions").get()).toEqual({ n: 0 });
  });
});
