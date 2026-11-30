import type { SessionMode } from "../modes/prompts.js";

export type MessageRole = "system" | "user" | "assistant" | "event";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
}

export interface Session {
  id: string;
  agentId: string;
  mode: SessionMode;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
  /** 使用自定义配置时覆盖全局模型 */
  useCustomConfig?: boolean;
  model?: string;
  /** 相对工作区的会话子目录 */
  workspaceSubdir?: string;
}

export interface SessionSummary {
  id: string;
  agentId: string;
  mode: SessionMode;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}
