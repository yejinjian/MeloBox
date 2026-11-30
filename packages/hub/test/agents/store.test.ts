import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { agentsFile, loadAgentsSnapshot } from "../../src/agents/persist.js";
import { AgentsStore } from "../../src/agents/store.js";

describe("agents store persist", () => {
  afterEach(() => {
    AgentsStore.reset();
  });

  it("reloads the seeded agents and later edits without duplicating", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-agents-"));
    AgentsStore.bind(dataDir);
    expect(existsSync(agentsFile(dataDir))).toBe(true);
    expect(existsSync(`${agentsFile(dataDir)}.tmp`)).toBe(false);

    const seeded = AgentsStore.list();
    AgentsStore.bind(dataDir);
    expect(AgentsStore.list()).toEqual(seeded);
    expect(AgentsStore.getDefaultId()).toBe("family-helper");
    expect(loadAgentsSnapshot(dataDir)).toEqual(loadAgentsSnapshot(dataDir));

    const created = AgentsStore.create({
      name: "书房助手",
      persona: "安静",
      keywords: ["书房"],
    });
    AgentsStore.update(created.id, { persona: "更安静" });
    AgentsStore.setDefaultId(created.id);

    AgentsStore.bind(dataDir);
    expect(AgentsStore.getDefaultId()).toBe(created.id);
    expect(AgentsStore.get("family-helper")?.personalityId).toBe("cute");
    expect(AgentsStore.get("family-notes")?.personalityId).toBe("blunt");
    expect(AgentsStore.get("family-weather")?.personalityId).toBe("chatty");
    expect(AgentsStore.get("family-notes")?.skills).toEqual(["family-notes"]);
    expect(AgentsStore.get("family-helper")?.skills).toContain("family-calendar");
    expect(AgentsStore.get(created.id)).toMatchObject({
      persona: "更安静",
      keywords: ["书房"],
      skills: [],
      personalityId: "gentle",
    });
    expect(AgentsStore.list()).toHaveLength(4);

    const once = AgentsStore.list();
    AgentsStore.bind(dataDir);
    expect(AgentsStore.list()).toEqual(once);
    expect(AgentsStore.list()).toHaveLength(4);
  });

  it("does not reseed when the file exists and is empty", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-agents-empty-"));
    writeFileSync(
      agentsFile(dataDir),
      JSON.stringify({ defaultAgentId: "custom", items: [] }),
      "utf8",
    );
    AgentsStore.bind(dataDir);
    expect(AgentsStore.list()).toEqual([]);
    expect(AgentsStore.getDefaultId()).toBe("custom");
    AgentsStore.bind(dataDir);
    expect(AgentsStore.list()).toEqual([]);
    expect(AgentsStore.getDefaultId()).toBe("custom");
  });

  it("backfills skills onto agents saved before the field existed", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-agents-skills-"));
    const file = agentsFile(dataDir);
    writeFileSync(
      file,
      JSON.stringify({
        defaultAgentId: "family-notes",
        items: [
          {
            id: "family-notes",
            name: "笔记",
            persona: "记",
            keywords: [],
            aliases: [],
            createdAt: "t",
            updatedAt: "t",
          },
          {
            id: "custom",
            name: "自定义",
            persona: "自定义",
            keywords: [],
            aliases: [],
            skills: ["family-calendar"],
            createdAt: "t",
            updatedAt: "t",
          },
        ],
      }),
      "utf8",
    );

    AgentsStore.bind(dataDir);
    expect(AgentsStore.get("family-notes")?.skills).toEqual(["family-notes"]);
    expect(AgentsStore.get("family-notes")?.personalityId).toBe("blunt");
    expect(AgentsStore.get("custom")?.skills).toEqual(["family-calendar"]);
    expect(AgentsStore.get("custom")?.personalityId).toBe("gentle");

    const disk = JSON.parse(readFileSync(file, "utf8")) as {
      items: Array<{ id: string; skills?: string[]; personalityId?: string }>;
    };
    expect(disk.items.find((item) => item.id === "family-notes")?.skills).toEqual(["family-notes"]);
    expect(disk.items.find((item) => item.id === "family-notes")?.personalityId).toBe("blunt");
    expect(disk.items.find((item) => item.id === "custom")?.skills).toEqual(["family-calendar"]);
    expect(disk.items.find((item) => item.id === "custom")?.personalityId).toBe("gentle");
  });

  it("leaves a corrupt agents file untouched", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-agents-bad-"));
    const file = agentsFile(dataDir);
    writeFileSync(file, "{", "utf8");
    expect(() => AgentsStore.bind(dataDir)).toThrow(/无法读取/);
    expect(readFileSync(file, "utf8")).toBe("{");
    expect(AgentsStore.getDefaultId()).toBe("family-helper");
  });
});
