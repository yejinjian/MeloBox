/** 家庭助手默认绑上的内置技能。 */
export const FAMILY_SKILL_SLUGS = [
  "family-notes",
  "family-todo",
  "family-calendar",
  "family-weather",
  "web-summary",
] as const;

/** 旧快照没有 skills 字段时，按 id 补上。未知 id 不开放技能。 */
export function defaultAgentSkills(id: string): string[] {
  if (id === "family-notes") return ["family-notes"];
  if (id === "family-weather") return ["family-weather"];
  if (id === "family-helper") return [...FAMILY_SKILL_SLUGS];
  return [];
}

export function normalizeSkillList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const slugs: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const slug = item.trim();
    if (!slug || slugs.includes(slug)) continue;
    slugs.push(slug);
  }
  return slugs;
}
