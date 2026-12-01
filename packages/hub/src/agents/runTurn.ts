import { buildSystemPrompt } from "../modes/prompts.js";
import type {
  LlmMessage,
  ModelStep,
  OpenAiCompatibleClient,
  OpenAiTool,
} from "../models/openaiCompatible.js";
import type { SchedulerStore } from "../scheduler/store.js";
import { SessionsStore } from "../sessions/store.js";
import type { Session } from "../sessions/types.js";
import type { SkillsStore } from "../skills/store.js";
import { buildAgentTools } from "../tools/agentTools.js";
import { echoTool } from "../tools/echo.js";
import {
  allowsLocalNotes,
  allowsLocalReminder,
  filterToolsForAgentSkills,
  resolveBoundSkills,
} from "../tools/skillFilter.js";
import { tryLocalNotesWrite } from "../tools/localNotes.js";
import { tryLocalReminderCreate } from "../tools/localReminder.js";
import { createToolRegistry } from "../tools/registry.js";
import type { ToolDefinition } from "../tools/types.js";
import { UsageStore } from "../usage/store.js";
import type { WikiStore } from "../wiki/store.js";

/** 一步 = 一次流式模型请求。前 3 步可执行工具，第 4 步不传 tools。 */
const MAX_TOOL_STEPS = 4;

/** 回合事件：文字 token 直接渲染；工具事件让工作台看到执行痕迹。 */
export type TurnEvent =
  | { type: "token"; token: string }
  | { type: "tool"; name: string; output: string };

export async function* runAssistantTurn(input: {
  session: Session;
  userText: string;
  client: OpenAiCompatibleClient;
  model: string;
  persona?: string;
  skills?: SkillsStore;
  wiki?: WikiStore;
  workspaceDir?: string;
  scheduler?: SchedulerStore;
  llmConfigured?: boolean;
  /** 传入后只保留这些已启用技能名下的工具。缺省则不按技能过滤。 */
  skillSlugs?: readonly string[];
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}): AsyncIterable<TurnEvent> {
  const {
    session,
    userText,
    client,
    model,
    persona,
    skills,
    wiki,
    workspaceDir,
    scheduler,
    llmConfigured,
    skillSlugs,
    fetchImpl,
    signal,
  } = input;

  const boundSkills = resolveBoundSkills(
    skillSlugs,
    skills?.list().filter((skill) => skill.enabled).map((skill) => skill.slug),
  );

  SessionsStore.appendMessage(session.id, { role: "user", content: userText });

  // Agent 模式 + 无 Key：本地捷径（提醒 / 笔记），保证家庭演示闭环
  if (session.mode === "agent" && !llmConfigured) {
    if (scheduler && allowsLocalReminder(boundSkills)) {
      const reminder = tryLocalReminderCreate(scheduler, userText, {
        sessionId: session.id,
        agentId: session.agentId,
      });
      if (reminder) {
        SessionsStore.appendMessage(session.id, { role: "assistant", content: reminder });
        UsageStore.record({
          kind: "chat",
          model: "local-reminder",
          agentId: session.agentId,
          sessionId: session.id,
          promptChars: userText.length,
          completionChars: reminder.length,
        });
        yield { type: "token", token: reminder };
        return;
      }
    }

    if (wiki && allowsLocalNotes(boundSkills)) {
      const local = tryLocalNotesWrite(wiki, userText);
      if (local) {
        SessionsStore.appendMessage(session.id, { role: "assistant", content: local });
        UsageStore.record({
          kind: "chat",
          model: "local-notes",
          agentId: session.agentId,
          sessionId: session.id,
          promptChars: userText.length,
          completionChars: local.length,
        });
        yield { type: "token", token: local };
        return;
      }
    }
  }

  const skillsSection =
    session.mode === "agent" && skills ? skills.buildPromptSection(1200, boundSkills) : undefined;
  const systemPrompt = buildSystemPrompt(session.mode, persona, skillsSection);
  // get() 返回快照。用户消息刚写入库，提示词必须再读一次才能带上它。
  const recorded = SessionsStore.get(session.id) ?? session;

  if (session.mode === "agent" && llmConfigured) {
    yield* runToolLoop({
      session: recorded,
      client,
      model,
      systemPrompt,
      tools: resolveAgentTools({ wiki, workspaceDir, scheduler, fetchImpl, skillSlugs: boundSkills }),
      signal,
    });
    return;
  }

  const llmMessages: LlmMessage[] = [
    { role: "system", content: systemPrompt },
    ...sessionHistoryAsLlm(recorded),
  ];

  const promptChars = countPromptChars(llmMessages);
  let assistant = "";
  try {
    for await (const token of client.streamChat({ model, messages: llmMessages, signal })) {
      assistant += token;
      yield { type: "token", token };
    }
  } finally {
    if (assistant) {
      SessionsStore.appendMessage(session.id, { role: "assistant", content: assistant });
    }
    UsageStore.record({
      kind: "chat",
      model,
      agentId: session.agentId,
      sessionId: session.id,
      promptChars,
      completionChars: assistant.length,
    });
  }
}

function resolveAgentTools(input: {
  wiki?: WikiStore;
  workspaceDir?: string;
  scheduler?: SchedulerStore;
  fetchImpl?: typeof fetch;
  skillSlugs?: readonly string[];
}): ToolDefinition[] {
  const tools =
    input.wiki && input.workspaceDir
      ? buildAgentTools({
          wiki: input.wiki,
          workspaceDir: input.workspaceDir,
          scheduler: input.scheduler,
          fetchImpl: input.fetchImpl,
        })
      : [echoTool];
  if (!input.skillSlugs) return tools;
  return filterToolsForAgentSkills(tools, input.skillSlugs);
}

async function* runToolLoop(input: {
  session: Session;
  client: OpenAiCompatibleClient;
  model: string;
  systemPrompt: string;
  tools: ToolDefinition[];
  signal?: AbortSignal;
}): AsyncIterable<TurnEvent> {
  const { session, client, model, systemPrompt, tools, signal } = input;
  const registry = createToolRegistry(tools);

  const llmMessages: LlmMessage[] = [
    { role: "system", content: systemPrompt },
    ...sessionHistoryAsLlm(session),
  ];

  const promptChars = countPromptChars(llmMessages);

  // 每步的文字都累积进这里：工具轮的前言（「我先查一下」）也要留在会话里，
  // 不能只留最后一轮的终答，否则用户回看时会觉得工具凭空跑了一次。
  let assistant = "";
  try {
    for (let step = 1; step <= MAX_TOOL_STEPS; step += 1) {
      if (signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }

      const allowTools = step < MAX_TOOL_STEPS;
      const stepResult = yield* streamOneStep({
        client,
        model,
        messages: llmMessages,
        tools: allowTools ? registry.openAiTools() : undefined,
        signal,
        onToken: (token) => {
          assistant += token;
        },
      });

      if (stepResult.kind === "final") {
        return assistant;
      }

      if (!allowTools) {
        // 最后一步没给 tools，模型只能出文本；若它仍空手而归，给一句可读的兜底
        if (assistant.trim()) return assistant;
        const fallback = `已达工具步数上限（${MAX_TOOL_STEPS}）。`;
        assistant = fallback;
        yield { type: "token", token: fallback };
        return fallback;
      }

      llmMessages.push({
        role: "assistant",
        content: stepResult.content,
        toolCalls: stepResult.calls,
      });

      for (const call of stepResult.calls) {
        const output = await registry.execute(call);
        // 会话用 event 给人看；发给模型的 tool 行必须是工具原文。
        SessionsStore.appendMessage(session.id, {
          role: "event",
          content: `${call.name}: ${output}`,
        });
        yield { type: "tool", name: call.name, output };
        llmMessages.push({
          role: "tool",
          toolCallId: call.id,
          name: call.name,
          content: output,
        });
      }
    }
    return assistant;
  } finally {
    if (assistant) {
      SessionsStore.appendMessage(session.id, { role: "assistant", content: assistant });
    }
    UsageStore.record({
      kind: "chat",
      model,
      agentId: session.agentId,
      sessionId: session.id,
      promptChars,
      completionChars: assistant.length,
    });
  }
}

/**
 * 跑一步流式模型请求，把 token 立刻转成 `token` 事件推出，
 * 同时通过 `onToken` 让调用方累积全文；最后返回这一步的 ModelStep。
 */
async function* streamOneStep(input: {
  client: OpenAiCompatibleClient;
  model: string;
  messages: LlmMessage[];
  tools?: readonly OpenAiTool[];
  signal?: AbortSignal;
  onToken: (token: string) => void;
}): AsyncGenerator<TurnEvent, ModelStep, void> {
  const { client, model, messages, tools, signal, onToken } = input;
  let step: ModelStep | undefined;
  for await (const event of client.streamStep({ model, messages, tools, signal })) {
    if (event.type === "token") {
      onToken(event.token);
      yield { type: "token", token: event.token };
      continue;
    }
    step = event.step;
  }
  if (!step) throw new Error("模型流没有给出步骤结果");
  return step;
}

function sessionHistoryAsLlm(session: Session): LlmMessage[] {
  const out: LlmMessage[] = [];
  for (const message of session.messages) {
    if (message.role === "user") {
      out.push({ role: "user", content: message.content });
    } else if (message.role === "assistant") {
      out.push({ role: "assistant", content: message.content });
    }
  }
  return out;
}

function countPromptChars(messages: readonly LlmMessage[]): number {
  let total = 0;
  for (const message of messages) {
    if (message.role === "assistant" && "toolCalls" in message) {
      total += message.content?.length ?? 0;
      continue;
    }
    total += message.content.length;
  }
  return total;
}
