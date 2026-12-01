import { agentSystemPersona } from "../agents/personaCompose.js";
import { AgentsStore } from "../agents/store.js";
import { runAssistantTurn } from "../agents/runTurn.js";
import type { OpenAiCompatibleClient } from "../models/openaiCompatible.js";
import { SessionsStore } from "../sessions/store.js";
import type { HubWorkspace } from "../workspace.js";
import type { SchedulerStore } from "./store.js";
import type { ScheduledJob } from "./types.js";

export function createSchedulerRunner(opts: {
  scheduler: SchedulerStore;
  workspace: HubWorkspace;
  llm: OpenAiCompatibleClient;
  model: string;
  llmConfigured: boolean;
  getModel?: () => string;
  getLlmConfigured?: () => boolean;
}) {
  let timer: ReturnType<typeof setInterval> | null = null;
  const model = () => opts.getModel?.() ?? opts.model;
  const llmConfigured = () => opts.getLlmConfigured?.() ?? opts.llmConfigured;

  async function fireJob(job: ScheduledJob, now = new Date()): Promise<void> {
    opts.scheduler.markJobRunning(job.id, now);

    try {
      if (job.type === "reminder") {
        opts.scheduler.enqueueDeliveries(job, job.text, now);
        if (job.injectToSession && job.sessionId) {
          SessionsStore.appendMessage(job.sessionId, {
            role: "event",
            content: `【reminder】到点：${job.title} — ${job.text}`,
          });
        }
        opts.scheduler.completeJobRun(job.id, { ok: true, response: job.text }, now);
        return;
      }

      // agent_run
      const agentId = job.agentId ?? AgentsStore.getDefaultId();
      const session =
        (job.sessionId ? SessionsStore.get(job.sessionId) : undefined) ??
        SessionsStore.findActiveByAgentId(agentId) ??
        SessionsStore.create({ agentId, mode: "agent", title: job.title });

      const agent = AgentsStore.get(session.agentId);
      let reply = "";
      for await (const event of runAssistantTurn({
        session,
        userText: job.text,
        client: opts.llm,
        model: (session.useCustomConfig && session.model) || agent?.model || model(),
        persona: agentSystemPersona(agent),
        skills: opts.workspace.skills,
        skillSlugs: agent?.skills ?? [],
        wiki: opts.workspace.wiki,
        workspaceDir: opts.workspace.workspaceDir,
        llmConfigured: llmConfigured(),
        // linkContext：默认 runAssistantTurn 已带会话历史；false 时仍走同会话但由上层约定
      })) {
        // agent_run 只关心最终摘要，工具事件与 token 都并进 reply
        if (event.type === "token") reply += event.token;
      }

      const summary = reply.slice(0, 500) || "（无输出）";
      if (job.injectToSession) {
        SessionsStore.appendMessage(session.id, {
          role: "event",
          content: `【agent_run】${job.title} 完成：${summary}`,
        });
      }
      opts.scheduler.enqueueDeliveries(job, `${job.title}：${summary}`, now);
      opts.scheduler.completeJobRun(job.id, { ok: true, response: summary }, now);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      opts.scheduler.completeJobRun(job.id, { ok: false, error: message }, now);
      throw err;
    }
  }

  async function runJobNow(id: string, now = new Date()): Promise<ScheduledJob | undefined> {
    const job = opts.scheduler.getJob(id);
    if (!job) return undefined;
    await fireJob(job, now);
    return opts.scheduler.getJob(id) ?? job;
  }

  async function tick(now = new Date()): Promise<number> {
    // 宕机补跑：每个到期任务本轮最多开火一次；周期任务在 complete 后从「现在」对齐下一拍，
    // 中间漏点不连环补（见 dueJobs 跳过 running + advanceJob(from now)）。
    const due = opts.scheduler.dueJobs(now);
    for (const job of due) {
      try {
        await fireJob(job, now);
      } catch (err) {
        console.error("[scheduler] fire failed", job.id, err);
      }
    }
    return due.length;
  }

  function start(intervalMs = 1000): void {
    if (timer) return;
    timer = setInterval(() => {
      void tick();
    }, intervalMs);
    // 不让 timer 拖住进程退出（测试友好）
    timer.unref?.();
  }

  function stop(): void {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  return { tick, fireJob, runJobNow, start, stop };
}

export type SchedulerRunner = ReturnType<typeof createSchedulerRunner>;
