import { randomUUID } from "node:crypto";
import path from "node:path";
import { closeDatabase, openDatabase } from "../db/open.js";
import { defaultAgentPersonality } from "./personaCompose.js";
import { loadAgentsSnapshot, saveAgentsSnapshot } from "./persist.js";
import { defaultAgentSkills, normalizeSkillList } from "./skillDefaults.js";
import type { AgentDef, AgentInput } from "./types.js";

const now = () => new Date().toISOString();

function seedAgents(): AgentDef[] {
  const ts = now();
  return [
    {
      id: "family-helper",
      name: "小盒",
      persona: "你是 MeloBox 家庭助手「小盒」，服务全家共用的共享空间。语气自然、简短、可执行。",
      keywords: [],
      aliases: ["小盒", "家庭助手", "family-helper"],
      skills: defaultAgentSkills("family-helper"),
      personalityId: defaultAgentPersonality("family-helper"),
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "family-notes",
      name: "笔记助手",
      persona: "你是家庭笔记助手，擅长把口述整理成可写入 Wiki 的短笔记；尚未接 Wiki 工具时先给出成稿。",
      keywords: ["笔记", "记一下", "wiki", "备忘"],
      aliases: ["笔记助手", "family-notes"],
      skills: defaultAgentSkills("family-notes"),
      personalityId: defaultAgentPersonality("family-notes"),
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "family-weather",
      name: "天气助手",
      persona: "你是家庭天气助手，回答简洁；无实时接口时说明需要查询并给出一般建议。",
      keywords: ["天气", "气温", "下雨", "穿什么"],
      aliases: ["天气助手", "family-weather"],
      skills: defaultAgentSkills("family-weather"),
      personalityId: defaultAgentPersonality("family-weather"),
      createdAt: ts,
      updatedAt: ts,
    },
  ];
}

export const AgentsStore = {
  _agents: new Map<string, AgentDef>(seedAgents().map((a) => [a.id, a])),
  _defaultAgentId: "family-helper",
  _dataDir: undefined as string | undefined,

  bind(dataDir: string): void {
    const resolved = path.resolve(dataDir);
    const loaded = loadAgentsSnapshot(resolved);
    openDatabase(resolved);
    this._dataDir = resolved;
    if (!loaded) {
      const seeded = seedAgents();
      this._agents = new Map(seeded.map((agent) => [agent.id, agent]));
      this._defaultAgentId = "family-helper";
      this.persist();
      return;
    }
    this._agents = new Map(loaded.items.map((agent) => [agent.id, agent]));
    this._defaultAgentId = loaded.defaultAgentId;
    if (loaded.backfillSkills || loaded.backfillPersonality) this.persist();
  },

  persist(): void {
    if (!this._dataDir) return;
    saveAgentsSnapshot(this._dataDir, {
      defaultAgentId: this._defaultAgentId,
      items: [...this._agents.values()],
    });
  },

  list(): AgentDef[] {
    return [...this._agents.values()].sort((a, b) => a.name.localeCompare(b.name, "zh"));
  },

  get(id: string): AgentDef | undefined {
    return this._agents.get(id);
  },

  getDefaultId(): string {
    return this._defaultAgentId;
  },

  setDefaultId(id: string): void {
    if (!this._agents.has(id)) throw new Error(`Agent 不存在: ${id}`);
    this._defaultAgentId = id;
    this.persist();
  },

  create(input: AgentInput): AgentDef {
    const id = input.id?.trim() || slugify(input.name) || randomUUID();
    if (this._agents.has(id)) throw new Error(`Agent id 已存在: ${id}`);
    const ts = now();
    const agent: AgentDef = {
      id,
      name: input.name.trim(),
      persona: input.persona.trim(),
      keywords: input.keywords ?? [],
      aliases: input.aliases ?? [],
      skills: normalizeSkillList(input.skills ?? []),
      personalityId: input.personalityId?.trim() || defaultAgentPersonality(id),
      customPersonality: readCustom(input.customPersonality),
      model: input.model?.trim() || undefined,
      createdAt: ts,
      updatedAt: ts,
    };
    this._agents.set(id, agent);
    this.persist();
    return agent;
  },

  update(id: string, patch: Partial<AgentInput>): AgentDef | undefined {
    const current = this._agents.get(id);
    if (!current) return undefined;
    const next: AgentDef = {
      ...current,
      name: patch.name?.trim() ?? current.name,
      persona: patch.persona?.trim() ?? current.persona,
      keywords: patch.keywords ?? current.keywords,
      aliases: patch.aliases ?? current.aliases,
      skills: patch.skills !== undefined ? normalizeSkillList(patch.skills) : current.skills,
      personalityId:
        patch.personalityId !== undefined
          ? patch.personalityId.trim() || current.personalityId
          : current.personalityId,
      customPersonality:
        patch.customPersonality !== undefined
          ? readCustom(patch.customPersonality)
          : current.customPersonality,
      model: patch.model !== undefined ? patch.model.trim() || undefined : current.model,
      updatedAt: now(),
    };
    this._agents.set(id, next);
    this.persist();
    return next;
  },

  /** 测试用：恢复播种状态，并解除落盘绑定，避免写回上一次的 dataDir。 */
  reset(): void {
    this._dataDir = undefined;
    this._agents = new Map(seedAgents().map((a) => [a.id, a]));
    this._defaultAgentId = "family-helper";
    closeDatabase();
  },
};

function readCustom(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed || undefined;
}

function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u4e00-\u9fff-]/g, "")
    .slice(0, 48);
}
