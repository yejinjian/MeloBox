import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { defaultAgentPersonality } from "./personaCompose.js";
import { defaultAgentSkills, normalizeSkillList } from "./skillDefaults.js";
import type { AgentDef } from "./types.js";

/** 与 sessions.json 同级。文件不存在时由 AgentsStore 播种并写入。 */
export interface AgentsSnapshot {
  defaultAgentId: string;
  items: AgentDef[];
}

export type LoadedAgentsSnapshot = AgentsSnapshot & {
  /** 磁盘上有 Agent 缺少 skills，已在内存补齐，调用方应写回。 */
  backfillSkills: boolean;
  /** 磁盘上有 Agent 缺少 personalityId，已在内存补齐，调用方应写回。 */
  backfillPersonality: boolean;
};

export function agentsFile(dataDir: string): string {
  return path.join(path.resolve(dataDir), "agents.json");
}

/** 文件不存在返回 null。调用方据此播种，已有文件则原样采用，不再补播种。 */
export function loadAgentsSnapshot(dataDir: string): LoadedAgentsSnapshot | null {
  const file = agentsFile(dataDir);
  if (!existsSync(file)) return null;
  const raw = readJson(file);
  if (!isRecord(raw)) throw new Error(`无法读取 ${file}: 根节点不是对象`);
  const parsed = parseAgents(raw.items, file);
  return {
    defaultAgentId: readDefaultAgentId(raw.defaultAgentId),
    items: parsed.items,
    backfillSkills: parsed.backfillSkills,
    backfillPersonality: parsed.backfillPersonality,
  };
}

export function saveAgentsSnapshot(dataDir: string, snapshot: AgentsSnapshot): void {
  writeJsonAtomic(agentsFile(dataDir), snapshot);
}

function readDefaultAgentId(value: unknown): string {
  if (typeof value === "string" && value.trim()) return value;
  return "family-helper";
}

function parseAgents(
  value: unknown,
  file: string,
): { items: AgentDef[]; backfillSkills: boolean; backfillPersonality: boolean } {
  if (!Array.isArray(value)) throw new Error(`无法读取 ${file}: items 不是数组`);
  let backfillSkills = false;
  let backfillPersonality = false;
  const items = value.map((item, index) => {
    if (!isRecord(item) || typeof item.id !== "string" || item.id.length === 0) {
      throw new Error(`无法读取 ${file}: items[${index}] 缺少 id`);
    }
    const missingSkills = !Array.isArray(item.skills);
    if (missingSkills) backfillSkills = true;
    const personalityId = readPersonalityId(item.personalityId, item.id);
    if (personalityId.backfill) backfillPersonality = true;
    return {
      ...(item as unknown as AgentDef),
      skills: missingSkills ? defaultAgentSkills(item.id) : normalizeSkillList(item.skills),
      personalityId: personalityId.id,
      customPersonality: readCustomPersonality(item.customPersonality),
    };
  });
  return { items, backfillSkills, backfillPersonality };
}

function readPersonalityId(
  value: unknown,
  agentId: string,
): { id: string; backfill: boolean } {
  if (typeof value !== "string" || value.trim().length === 0) {
    return { id: defaultAgentPersonality(agentId), backfill: true };
  }
  const id = value.trim();
  return { id, backfill: id !== value };
}

function readCustomPersonality(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed || undefined;
}

function readJson(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as unknown;
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`无法读取 ${file}: ${detail}`);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** 先写临时文件再 rename。中断时读到的仍是上一份完整快照，残留的 .tmp 不会被加载。 */
function writeJsonAtomic(file: string, value: unknown): void {
  mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, JSON.stringify(value, null, 2), "utf8");
  renameSync(tmp, file);
}
