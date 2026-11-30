export type JobType = "reminder" | "agent_run";

export type ScheduleRule =
  | { kind: "once"; at: string }
  | { kind: "daily"; hour: number; minute: number }
  | { kind: "weekdays"; hour: number; minute: number }
  | { kind: "weekly"; dow: number[]; hour: number; minute: number }
  | { kind: "cron"; expr: string };

export type JobStatus = "active" | "completed" | "cancelled" | "failed";

export type JobLastStatus = "running" | "ok" | "error" | "retrying";

export interface ScheduledJob {
  id: string;
  type: JobType;
  title: string;
  /** reminder 播报文案；agent_run 的 prompt */
  text: string;
  schedule: ScheduleRule;
  nextRunAt: string;
  /** 默认 ["*online"] */
  targets: string[];
  agentId?: string;
  sessionId?: string;
  injectToSession: boolean;
  status: JobStatus;
  /** 关闭后 due 扫描跳过 */
  enabled: boolean;
  maxRetries: number;
  retryIntervalSec: number;
  retryCount: number;
  /** 成功后硬删（单次任务） */
  deleteOnSuccess: boolean;
  /** agent_run 时是否带上目标会话历史 */
  linkContext: boolean;
  lastRunAt?: string;
  lastFinishedAt?: string;
  lastStatus?: JobLastStatus;
  lastError?: string;
  lastResponse?: string;
  runCount: number;
  errorCount: number;
  createdAt: string;
  updatedAt: string;
  /** 预留；v1 未实现贪睡 */
  snoozeMinutes?: number;
}

export interface CreateJobInput {
  type: JobType;
  title: string;
  text: string;
  schedule: ScheduleRule;
  targets?: string[];
  agentId?: string;
  sessionId?: string;
  injectToSession?: boolean;
  enabled?: boolean;
  maxRetries?: number;
  retryIntervalSec?: number;
  deleteOnSuccess?: boolean;
  linkContext?: boolean;
}

export interface PatchJobInput {
  title?: string;
  text?: string;
  schedule?: ScheduleRule;
  targets?: string[];
  agentId?: string;
  sessionId?: string;
  injectToSession?: boolean;
  enabled?: boolean;
  maxRetries?: number;
  retryIntervalSec?: number;
  deleteOnSuccess?: boolean;
  linkContext?: boolean;
  status?: JobStatus;
}

export type DeliveryStatus = "pending" | "delivered" | "failed" | "expired";

export interface Delivery {
  id: string;
  jobId: string;
  clientId: string;
  text: string;
  status: DeliveryStatus;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
}

export interface NotificationRecord {
  id: string;
  jobId: string;
  kind: "reminder" | "agent_run" | "delivery";
  title: string;
  body: string;
  status: "info" | "pending" | "delivered" | "failed";
  createdAt: string;
}

export interface ClientPresence {
  clientId: string;
  lastSeenAt: string;
  ttsEnabled: boolean;
  profile?: string;
}

/** 旧快照缺字段时补齐默认值。 */
export function normalizeScheduledJob(raw: ScheduledJob): ScheduledJob {
  return {
    ...raw,
    enabled: raw.enabled ?? true,
    maxRetries: raw.maxRetries ?? 0,
    retryIntervalSec: raw.retryIntervalSec ?? 60,
    retryCount: raw.retryCount ?? 0,
    deleteOnSuccess: raw.deleteOnSuccess ?? false,
    linkContext: raw.linkContext ?? false,
    runCount: raw.runCount ?? 0,
    errorCount: raw.errorCount ?? 0,
    injectToSession: raw.injectToSession ?? true,
  };
}
