import { randomUUID } from "node:crypto";
import { currentDatabase } from "./open.js";

export interface Personality {
  id: string;
  name: string;
  description: string;
  traits: string[];
  speakingStyle: string;
  isBuiltin: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PersonalityInput {
  id?: string;
  name: string;
  description: string;
  traits: string[];
  speakingStyle: string;
}

/** `custom` 不入库。Agent 用这个 id 时，正文来自 customPersonality。 */
export const CUSTOM_PERSONALITY_ID = "custom";

export class PersonalityError extends Error {
  constructor(
    readonly code: "conflict" | "builtin" | "closed",
    message: string,
  ) {
    super(message);
    this.name = "PersonalityError";
  }
}

type PersonalityRow = {
  id: string;
  name: string;
  description: string;
  traits: string;
  speaking_style: string;
  is_builtin: number;
  is_active: number;
  created_at: string;
  updated_at: string;
};

const SELECT_ACTIVE = `
  SELECT id, name, description, traits, speaking_style, is_builtin, is_active, created_at, updated_at
  FROM personalities
  WHERE is_active = 1
  ORDER BY is_builtin DESC, created_at ASC
`;

export const PersonalitiesStore = {
  listActive(): Personality[] {
    const db = requireDb();
    const rows = db.prepare(SELECT_ACTIVE).all() as PersonalityRow[];
    return rows.map(toPersonality);
  },

  /** 库未打开时返回 undefined，调用方按未知性格退回默认风格。 */
  get(id: string): Personality | undefined {
    const db = currentDatabase();
    if (!db) return undefined;
    const row = db
      .prepare(
        `SELECT id, name, description, traits, speaking_style, is_builtin, is_active, created_at, updated_at
         FROM personalities WHERE id = ?`,
      )
      .get(id) as PersonalityRow | undefined;
    return row ? toPersonality(row) : undefined;
  },

  create(input: PersonalityInput): Personality {
    const db = requireDb();
    const id = input.id?.trim() || slugify(input.name) || randomUUID();
    if (id === CUSTOM_PERSONALITY_ID) {
      throw new PersonalityError("conflict", "id custom 留给 Agent 的覆盖文案");
    }
    const exists = db.prepare("SELECT 1 AS ok FROM personalities WHERE id = ?").get(id);
    if (exists) throw new PersonalityError("conflict", `性格 id 已存在: ${id}`);

    const ts = new Date().toISOString();
    db.prepare(
      `INSERT INTO personalities (
        id, name, description, traits, speaking_style, is_builtin, is_active, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 0, 1, ?, ?)`,
    ).run(
      id,
      input.name.trim(),
      input.description.trim(),
      JSON.stringify(normalizeTraits(input.traits)),
      input.speakingStyle.trim(),
      ts,
      ts,
    );

    const created = this.get(id);
    if (!created) throw new PersonalityError("closed", "性格写入后无法读取");
    return created;
  },

  update(id: string, patch: Partial<PersonalityInput>): Personality | undefined {
    const current = this.get(id);
    if (!current) return undefined;
    if (current.isBuiltin) throw new PersonalityError("builtin", "内置性格不可修改");

    const next: Personality = {
      ...current,
      name: patch.name !== undefined ? patch.name.trim() : current.name,
      description: patch.description !== undefined ? patch.description.trim() : current.description,
      traits: patch.traits !== undefined ? normalizeTraits(patch.traits) : current.traits,
      speakingStyle: patch.speakingStyle !== undefined ? patch.speakingStyle.trim() : current.speakingStyle,
      updatedAt: new Date().toISOString(),
    };

    requireDb()
      .prepare(
        `UPDATE personalities
         SET name = ?, description = ?, traits = ?, speaking_style = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(next.name, next.description, JSON.stringify(next.traits), next.speakingStyle, next.updatedAt, id);

    return next;
  },
};

function requireDb() {
  const db = currentDatabase();
  if (!db) throw new PersonalityError("closed", "性格库未打开");
  return db;
}

function toPersonality(row: PersonalityRow): Personality {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    traits: readTraits(row.traits),
    speakingStyle: row.speaking_style,
    isBuiltin: row.is_builtin === 1,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function readTraits(raw: string): string[] {
  const parsed = JSON.parse(raw) as unknown;
  if (!Array.isArray(parsed) || parsed.some((item) => typeof item !== "string")) {
    throw new Error("性格 traits 不是字符串数组");
  }
  return parsed;
}

function normalizeTraits(traits: string[]): string[] {
  const out: string[] = [];
  for (const trait of traits) {
    const trimmed = trait.trim();
    if (!trimmed || out.includes(trimmed)) continue;
    out.push(trimmed);
  }
  return out;
}

function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u4e00-\u9fff-]/g, "")
    .slice(0, 48);
}
