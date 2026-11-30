import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { closeDatabase, openDatabase } from "../../src/db/open.js";
import { PersonalitiesStore } from "../../src/db/personalities.js";

describe("personalities sqlite", () => {
  afterEach(() => {
    closeDatabase();
  });

  it("seeds 12 builtins once, keeps custom rows, and reseeds an empty table", () => {
    const dataDir = mkdtempSync(path.join(tmpdir(), "melobox-personality-"));
    openDatabase(dataDir);

    const first = PersonalitiesStore.listActive();
    expect(first).toHaveLength(12);
    expect(first.map((item) => item.id)[0]).toBe("grumpy");
    expect(first.map((item) => item.id)[11]).toBe("zen");
    expect(first.every((item) => item.isBuiltin && item.isActive)).toBe(true);
    expect(PersonalitiesStore.get("gentle")).toMatchObject({
      name: "温柔姐姐",
      traits: ["温柔", "体贴", "关怀", "治愈"],
    });

    const created = PersonalitiesStore.create({
      name: "家里的猫",
      description: "喵",
      traits: ["软"],
      speakingStyle: "短句，喵一声。",
    });
    expect(created.isBuiltin).toBe(false);

    closeDatabase();
    openDatabase(dataDir);
    expect(PersonalitiesStore.listActive().map((item) => item.id)).toEqual([
      ...first.map((item) => item.id),
      created.id,
    ]);

    openDatabase(dataDir).prepare("DELETE FROM personalities").run();
    closeDatabase();
    openDatabase(dataDir);
    const reseeded = PersonalitiesStore.listActive();
    expect(reseeded).toHaveLength(12);
    expect(reseeded.map((item) => item.id)).toEqual(first.map((item) => item.id));
  });
});
