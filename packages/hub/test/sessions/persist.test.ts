import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { closeDatabase } from "../../src/db/open.js";
import { SessionsStore } from "../../src/sessions/store.js";

describe("sessions persist", () => {
  afterEach(() => {
    SessionsStore.clear();
    closeDatabase();
  });

  it("survives rebind from disk", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-sessions-"));
    SessionsStore.bind(dataDir);
    const created = SessionsStore.create({ mode: "agent", title: "持久会话" });
    SessionsStore.appendMessage(created.id, { role: "user", content: "你好" });
    SessionsStore.persist();
    expect(existsSync(path.join(dataDir, "sessions.json"))).toBe(false);

    closeDatabase();
    SessionsStore.bind(dataDir);
    const loaded = SessionsStore.get(created.id);
    expect(loaded?.title).toBe("持久会话");
    expect(loaded?.messages).toHaveLength(1);
    expect(loaded?.messages[0]?.content).toBe("你好");
  });
});
