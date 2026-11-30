import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { closeDatabase } from "../../src/db/open.js";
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
});
