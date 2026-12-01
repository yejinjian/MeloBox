import { SessionsApi } from "@/api/sessions";
import type {
  ChatMessage,
  Health,
  Session,
  SessionMode,
  UsageResponse,
} from "@/dto/sessions";

export interface ToolTrace {
  name: string;
  output: string;
}

export interface StreamTurnResult {
  assistantText: string;
  /** 本轮执行过的工具，供会话临时展示；持久轨迹留给后续 PR。 */
  tools: ToolTrace[];
}

export const SessionsService = {
  async probe(): Promise<Health> {
    return SessionsApi.health();
  },

  async usage(): Promise<UsageResponse> {
    return SessionsApi.usage();
  },

  async list() {
    return (await SessionsApi.list()).items;
  },

  async get(id: string): Promise<Session> {
    return SessionsApi.get(id);
  },

  async create(mode: SessionMode = "agent", title?: string): Promise<Session> {
    return SessionsApi.create({ mode, title });
  },

  async ensureSession(mode: SessionMode = "agent"): Promise<Session> {
    const listed = await SessionsApi.list();
    const newest = listed.items[0];
    if (newest) {
      return SessionsApi.get(newest.id);
    }
    return SessionsApi.create({ mode });
  },

  async switchMode(sessionId: string, mode: SessionMode): Promise<Session> {
    return SessionsApi.setMode(sessionId, mode);
  },

  async patchSession(
    sessionId: string,
    patch: {
      useCustomConfig?: boolean;
      model?: string;
      workspaceSubdir?: string;
      title?: string;
    },
  ): Promise<Session> {
    return SessionsApi.patch(sessionId, patch);
  },

  async sendAndStream(
    sessionId: string,
    content: string,
    onToken: (token: string) => void,
    onTool?: (tool: ToolTrace) => void,
  ): Promise<StreamTurnResult> {
    let assistantText = "";
    let streamError: string | undefined;
    const tools: ToolTrace[] = [];

    await SessionsApi.streamMessage(sessionId, content, (event, data) => {
      if (event === "token") {
        try {
          const parsed = JSON.parse(data) as { token?: string };
          if (parsed.token) {
            assistantText += parsed.token;
            onToken(parsed.token);
          }
        } catch {
          // 跳过坏帧，等后续 token
        }
        return;
      }
      if (event === "tool") {
        try {
          const parsed = JSON.parse(data) as { name?: string; output?: string };
          if (parsed.name) {
            const trace = { name: parsed.name, output: parsed.output ?? "" };
            tools.push(trace);
            onTool?.(trace);
          }
        } catch {
          // 工具帧坏了不影响文字流，直接跳过
        }
        return;
      }
      if (event === "error") {
        try {
          const parsed = JSON.parse(data) as { message?: string };
          streamError = parsed.message ?? "生成失败";
        } catch {
          streamError = "生成失败";
        }
      }
    });

    if (streamError) {
      throw new Error(streamError);
    }

    return { assistantText, tools };
  },

  toOptimisticUserMessage(content: string): ChatMessage {
    return {
      id: `local-${Date.now()}`,
      role: "user",
      content,
      createdAt: new Date().toISOString(),
    };
  },
};
