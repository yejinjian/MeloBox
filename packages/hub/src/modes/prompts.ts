export type SessionMode = "agent" | "chat";

const FALLBACK_PERSONA = `你是 MeloBox 家庭助手「小盒」，服务全家共用的共享空间。语气自然、简短、可执行。`;

/** Agent 模式注入 skill；对话模式刻意不注入工具与技能正文。 */
export function buildSystemPrompt(
  mode: SessionMode,
  persona?: string,
  skillsSection?: string,
): string {
  const base = persona?.trim() || FALLBACK_PERSONA;
  if (mode === "chat") {
    return `${base}
当前为对话模式：只做闲聊、改写与解释，不要假装调用工具或技能。`;
  }

  const skills = skillsSection?.trim()
    ? `\n\n${skillsSection.trim()}\n`
    : "\n（当前无启用技能）\n";

  return `${base}
当前为 Agent 模式：可按技能说明办事。需要写家庭笔记时调用 wiki_write；检索笔记用 wiki_search / wiki_list；读工作区文件用 file_read / file_list；工作区内探测可用 shell_exec（危险命令会被拒绝）；摘要网页用 web_fetch；查天气用 weather_query；创建/查询/取消闹钟与定时任务用 tasks_create / tasks_list / tasks_cancel。调试回显可用 echo。不要伪造已执行结果。
${skills}`;
}
