import type { SchedulerStore } from "../scheduler/store.js";
import type {
  CreateJobInput,
  JobType,
  PatchJobInput,
  ScheduleRule,
} from "../scheduler/types.js";
import type { ToolDefinition } from "./types.js";

export function createJobTools(scheduler: SchedulerStore): ToolDefinition[] {
  return [
    {
      name: "tasks_create",
      description:
        "创建 reminder（到点播报）或 agent_run（到点跑 Agent）。schedule 支持 once/daily/weekdays/weekly/cron",
      parameters: {
        type: "object",
        properties: {
          type: { type: "string", description: "reminder 或 agent_run" },
          title: { type: "string" },
          text: { type: "string", description: "提醒文案或 agent_run 的 prompt" },
          schedule: {
            type: "object",
            description:
              "once:{kind,at}；daily/weekdays:{kind,hour,minute}；weekly:{kind,dow,hour,minute}；cron:{kind,expr}",
          },
          targets: {
            type: "array",
            description: "听筒 clientId 列表；省略则为 *online",
          },
          sessionId: { type: "string" },
          agentId: { type: "string" },
          enabled: { type: "boolean", description: "默认 true" },
          maxRetries: { type: "number", description: "失败重试次数，默认 0" },
          retryIntervalSec: { type: "number", description: "重试间隔秒，默认 60" },
          deleteOnSuccess: { type: "boolean", description: "成功后硬删，适合单次任务" },
          linkContext: { type: "boolean", description: "agent_run 是否关联会话上下文" },
        },
        required: ["type", "title", "text", "schedule"],
        additionalProperties: false,
      },
      execute(args) {
        try {
          const input = parseCreateInput(args);
          const job = scheduler.createJob(input);
          return JSON.stringify({
            ok: true,
            id: job.id,
            type: job.type,
            nextRunAt: job.nextRunAt,
            targets: job.targets,
            enabled: job.enabled,
            schedule: job.schedule,
          });
        } catch (err) {
          return JSON.stringify({
            error: err instanceof Error ? err.message : String(err),
          });
        }
      },
    },
    {
      name: "tasks_list",
      description: "列出调度任务",
      parameters: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute() {
        return JSON.stringify(
          scheduler.listJobs().map((job) => ({
            id: job.id,
            type: job.type,
            title: job.title,
            status: job.status,
            enabled: job.enabled,
            nextRunAt: job.nextRunAt,
            targets: job.targets,
            schedule: job.schedule,
            lastStatus: job.lastStatus,
            runCount: job.runCount,
          })),
        );
      },
    },
    {
      name: "tasks_update",
      description: "更新任务（标题/文案/schedule/启停/重试等）",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          text: { type: "string" },
          schedule: { type: "object" },
          enabled: { type: "boolean" },
          maxRetries: { type: "number" },
          retryIntervalSec: { type: "number" },
          deleteOnSuccess: { type: "boolean" },
          linkContext: { type: "boolean" },
          status: { type: "string", description: "active 或 cancelled" },
        },
        required: ["id"],
        additionalProperties: false,
      },
      execute(args) {
        if (typeof args.id !== "string" || !args.id.trim()) {
          return JSON.stringify({ error: "缺少 id" });
        }
        try {
          const patch: PatchJobInput = {};
          if (typeof args.title === "string") patch.title = args.title.trim();
          if (typeof args.text === "string") patch.text = args.text.trim();
          if (args.schedule !== undefined) patch.schedule = parseSchedule(args.schedule);
          if (typeof args.enabled === "boolean") patch.enabled = args.enabled;
          if (typeof args.maxRetries === "number") patch.maxRetries = args.maxRetries;
          if (typeof args.retryIntervalSec === "number") {
            patch.retryIntervalSec = args.retryIntervalSec;
          }
          if (typeof args.deleteOnSuccess === "boolean") {
            patch.deleteOnSuccess = args.deleteOnSuccess;
          }
          if (typeof args.linkContext === "boolean") patch.linkContext = args.linkContext;
          if (args.status === "active" || args.status === "cancelled") {
            patch.status = args.status;
          }
          const job = scheduler.patchJob(args.id, patch);
          if (!job) return JSON.stringify({ error: "任务不存在或不可改" });
          return JSON.stringify({
            ok: true,
            id: job.id,
            status: job.status,
            enabled: job.enabled,
            nextRunAt: job.nextRunAt,
          });
        } catch (err) {
          return JSON.stringify({
            error: err instanceof Error ? err.message : String(err),
          });
        }
      },
    },
    {
      name: "tasks_cancel",
      description: "软取消调度任务（保留记录）",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string", description: "任务 id" },
        },
        required: ["id"],
        additionalProperties: false,
      },
      execute(args) {
        if (typeof args.id !== "string" || !args.id.trim()) {
          return JSON.stringify({ error: "缺少 id" });
        }
        const job = scheduler.cancelJob(args.id);
        if (!job) return JSON.stringify({ error: "任务不存在" });
        return JSON.stringify({ ok: true, id: job.id, status: job.status });
      },
    },
    {
      name: "tasks_delete",
      description: "硬删除调度任务",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string", description: "任务 id" },
        },
        required: ["id"],
        additionalProperties: false,
      },
      execute(args) {
        if (typeof args.id !== "string" || !args.id.trim()) {
          return JSON.stringify({ error: "缺少 id" });
        }
        const job = scheduler.deleteJob(args.id);
        if (!job) return JSON.stringify({ error: "任务不存在" });
        return JSON.stringify({ ok: true, id: job.id, deleted: true });
      },
    },
  ];
}

function parseCreateInput(args: Readonly<Record<string, unknown>>): CreateJobInput {
  const type = args.type;
  if (type !== "reminder" && type !== "agent_run") {
    throw new Error("type 必须是 reminder 或 agent_run");
  }
  if (typeof args.title !== "string" || !args.title.trim()) {
    throw new Error("缺少 title");
  }
  if (typeof args.text !== "string" || !args.text.trim()) {
    throw new Error("缺少 text");
  }
  const schedule = parseSchedule(args.schedule);
  const targets = Array.isArray(args.targets)
    ? args.targets.filter((t): t is string => typeof t === "string" && t.length > 0)
    : undefined;
  return {
    type: type as JobType,
    title: args.title.trim(),
    text: args.text.trim(),
    schedule,
    targets,
    sessionId: typeof args.sessionId === "string" ? args.sessionId : undefined,
    agentId: typeof args.agentId === "string" ? args.agentId : undefined,
    enabled: typeof args.enabled === "boolean" ? args.enabled : undefined,
    maxRetries: typeof args.maxRetries === "number" ? args.maxRetries : undefined,
    retryIntervalSec:
      typeof args.retryIntervalSec === "number" ? args.retryIntervalSec : undefined,
    deleteOnSuccess:
      typeof args.deleteOnSuccess === "boolean" ? args.deleteOnSuccess : undefined,
    linkContext: typeof args.linkContext === "boolean" ? args.linkContext : undefined,
  };
}

function parseSchedule(raw: unknown): ScheduleRule {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("schedule 无效");
  }
  const s = raw as Record<string, unknown>;
  const kind = s.kind;
  if (kind === "once") {
    if (typeof s.at !== "string" || !s.at) throw new Error("once 需要 at");
    return { kind: "once", at: s.at };
  }
  if (kind === "daily" || kind === "weekdays") {
    const hour = Number(s.hour);
    const minute = Number(s.minute);
    if (!Number.isInteger(hour) || hour < 0 || hour > 23) throw new Error("hour 无效");
    if (!Number.isInteger(minute) || minute < 0 || minute > 59) throw new Error("minute 无效");
    return { kind, hour, minute };
  }
  if (kind === "weekly") {
    const hour = Number(s.hour);
    const minute = Number(s.minute);
    if (!Number.isInteger(hour) || hour < 0 || hour > 23) throw new Error("hour 无效");
    if (!Number.isInteger(minute) || minute < 0 || minute > 59) throw new Error("minute 无效");
    if (!Array.isArray(s.dow) || !s.dow.length) throw new Error("weekly 需要 dow");
    const dow = s.dow.map((d) => Number(d));
    if (dow.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) throw new Error("dow 无效");
    return { kind: "weekly", dow, hour, minute };
  }
  if (kind === "cron") {
    if (typeof s.expr !== "string" || !s.expr.trim()) throw new Error("cron 需要 expr");
    return { kind: "cron", expr: s.expr.trim() };
  }
  throw new Error("未知 schedule.kind");
}
