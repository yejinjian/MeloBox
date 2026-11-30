export interface AgentDef {
  id: string;
  name: string;
  /** 人设，注入系统提示。 */
  persona: string;
  /** 规则路由关键词（大小写不敏感子串匹配）。 */
  keywords: string[];
  /** 可选别名，命中则直接路由（如「小盒」「天气助手」）。 */
  aliases: string[];
  /** 绑定的技能 slug。只这些技能名下的工具可被调用。 */
  skills: string[];
  /** 性格 id。`custom` 时正文来自 customPersonality。 */
  personalityId: string;
  /** personalityId 为 custom 时注入的性格正文。 */
  customPersonality?: string;
  model?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AgentInput {
  id?: string;
  name: string;
  persona: string;
  keywords?: string[];
  aliases?: string[];
  skills?: string[];
  personalityId?: string;
  customPersonality?: string;
  model?: string;
}
