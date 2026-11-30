/**
 * 技能才允许调用的工具。没有主人的工具（echo、file_*）任何 Agent 都能用。
 * wiki 归笔记/待办（写入也归网页摘要）；任务工具只归日程。
 */
const TOOL_SKILL_OWNERS: Record<string, readonly string[]> = {
  wiki_list: ["family-notes", "family-todo"],
  wiki_search: ["family-notes", "family-todo"],
  wiki_write: ["family-notes", "family-todo", "web-summary"],
  web_fetch: ["web-summary"],
  weather_query: ["family-weather"],
  tasks_create: ["family-calendar"],
  tasks_list: ["family-calendar"],
  tasks_cancel: ["family-calendar"],
  // shell_exec / echo / file_*：无主人，任何绑定 Agent 可用，靠 commandGuard 拦危险命令
};

export function filterToolsForAgentSkills<T extends { name: string }>(
  tools: readonly T[],
  skillSlugs: readonly string[],
): T[] {
  const bound = new Set(skillSlugs);
  return tools.filter((tool) => {
    const owners = TOOL_SKILL_OWNERS[tool.name];
    if (!owners) return true;
    return owners.some((slug) => bound.has(slug));
  });
}

/** `bound` 缺省表示不按技能限制。传入后与全局启用技能取交集。 */
export function resolveBoundSkills(
  bound: readonly string[] | undefined,
  enabledSlugs: readonly string[] | undefined,
): readonly string[] | undefined {
  if (!bound) return undefined;
  if (!enabledSlugs) return bound;
  const enabled = new Set(enabledSlugs);
  return bound.filter((slug) => enabled.has(slug));
}

export function allowsLocalNotes(skillSlugs: readonly string[] | undefined): boolean {
  if (!skillSlugs) return true;
  return skillSlugs.some((slug) => slug === "family-notes" || slug === "family-todo");
}

export function allowsLocalReminder(skillSlugs: readonly string[] | undefined): boolean {
  if (!skillSlugs) return true;
  return skillSlugs.includes("family-calendar");
}
