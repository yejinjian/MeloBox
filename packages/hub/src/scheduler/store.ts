import { randomUUID } from "node:crypto";
import path from "node:path";
import { computeNextRunAt } from "./nextRun.js";
import { loadSchedulerSnapshot, saveSchedulerSnapshot, type SchedulerSnapshot } from "./persist.js";
import { assertValidCronExpr } from "./cron.js";
import type {
  ClientPresence,
  CreateJobInput,
  Delivery,
  NotificationRecord,
  PatchJobInput,
  ScheduledJob,
} from "./types.js";
import { normalizeScheduledJob } from "./types.js";

const ONLINE_TTL_MS = 45_000;
const DEFAULT_RETRY_WINDOW_MS = 30 * 60_000;

export function createSchedulerStore(opts: {
  timeZone?: string;
  retryWindowMs?: number;
  /** 设置后，jobs / deliveries / notifications 写入 dataDir/scheduler.json。 */
  dataDir?: string;
  /** 新建非 *online 投递时回调（供 SSE 即时推送）。 */
  onDeliveriesCreated?: (rows: Delivery[]) => void;
}) {
  const timeZone = opts.timeZone ?? "Asia/Shanghai";
  const retryWindowMs = opts.retryWindowMs ?? DEFAULT_RETRY_WINDOW_MS;
  const dataDir = opts.dataDir ? path.resolve(opts.dataDir) : undefined;
  let onDeliveriesCreated = opts.onDeliveriesCreated;

  const jobs = new Map<string, ScheduledJob>();
  const deliveries = new Map<string, Delivery>();
  const notifications: NotificationRecord[] = [];
  // 听筒在线状态来自 SSE 保活，不写入快照。重启后需重新建连。
  const clients = new Map<string, ClientPresence>();

  function setDeliveryListener(fn: ((rows: Delivery[]) => void) | undefined): void {
    onDeliveriesCreated = fn;
  }

  function emitDeliveries(rows: Delivery[]): void {
    const pushable = rows.filter((row) => row.clientId !== "*online");
    if (pushable.length) onDeliveriesCreated?.(pushable);
  }

  function snapshot(): SchedulerSnapshot {
    return {
      jobs: [...jobs.values()],
      deliveries: [...deliveries.values()],
      notifications: [...notifications],
    };
  }

  function persist(): void {
    if (!dataDir) return;
    saveSchedulerSnapshot(dataDir, snapshot());
  }

  function hydrate(): void {
    if (!dataDir) return;
    const loaded = loadSchedulerSnapshot(dataDir);
    jobs.clear();
    deliveries.clear();
    notifications.length = 0;
    for (const job of loaded.jobs) jobs.set(job.id, job);
    for (const row of loaded.deliveries) deliveries.set(row.id, row);
    notifications.push(...loaded.notifications);
  }

  hydrate();

  function createJob(input: CreateJobInput): ScheduledJob {
    const now = new Date();
    const schedule =
      input.schedule.kind === "cron"
        ? { kind: "cron" as const, expr: assertValidCronExpr(input.schedule.expr) }
        : input.schedule;
    const nextRunAt = computeNextRunAt(schedule, timeZone, now);
    const job = normalizeScheduledJob({
      id: randomUUID(),
      type: input.type,
      title: input.title,
      text: input.text,
      schedule,
      nextRunAt,
      targets: input.targets?.length ? input.targets : ["*online"],
      agentId: input.agentId,
      sessionId: input.sessionId,
      injectToSession: input.injectToSession ?? true,
      status: "active",
      enabled: input.enabled ?? true,
      maxRetries: input.maxRetries ?? 0,
      retryIntervalSec: input.retryIntervalSec ?? 60,
      retryCount: 0,
      deleteOnSuccess: input.deleteOnSuccess ?? schedule.kind === "once",
      linkContext: input.linkContext ?? false,
      runCount: 0,
      errorCount: 0,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });
    jobs.set(job.id, job);
    persist();
    return job;
  }

  function listJobs(): ScheduledJob[] {
    return [...jobs.values()].sort((a, b) => a.nextRunAt.localeCompare(b.nextRunAt));
  }

  function getJob(id: string): ScheduledJob | undefined {
    return jobs.get(id);
  }

  function cancelJob(id: string): ScheduledJob | undefined {
    const job = jobs.get(id);
    if (!job) return undefined;
    job.status = "cancelled";
    job.enabled = false;
    job.updatedAt = new Date().toISOString();
    persist();
    return job;
  }

  function deleteJob(id: string): ScheduledJob | undefined {
    const job = jobs.get(id);
    if (!job) return undefined;
    jobs.delete(id);
    persist();
    return job;
  }

  function patchJob(id: string, patch: PatchJobInput): ScheduledJob | undefined {
    const job = jobs.get(id);
    if (!job) return undefined;

    const now = new Date();
    if (patch.title !== undefined) job.title = patch.title;
    if (patch.text !== undefined) job.text = patch.text;
    if (patch.targets !== undefined) {
      job.targets = patch.targets.length ? patch.targets : ["*online"];
    }
    if (patch.agentId !== undefined) job.agentId = patch.agentId;
    if (patch.sessionId !== undefined) job.sessionId = patch.sessionId;
    if (patch.injectToSession !== undefined) job.injectToSession = patch.injectToSession;
    if (patch.enabled !== undefined) {
      job.enabled = patch.enabled;
      if (patch.enabled && (job.status === "failed" || job.status === "completed" || job.status === "cancelled")) {
        job.status = "active";
      }
    }
    if (patch.maxRetries !== undefined) job.maxRetries = Math.max(0, patch.maxRetries);
    if (patch.retryIntervalSec !== undefined) {
      job.retryIntervalSec = Math.max(1, patch.retryIntervalSec);
    }
    if (patch.deleteOnSuccess !== undefined) job.deleteOnSuccess = patch.deleteOnSuccess;
    if (patch.linkContext !== undefined) job.linkContext = patch.linkContext;
    if (patch.status === "cancelled") {
      job.status = "cancelled";
      job.enabled = false;
    } else if (patch.status === "active" && (job.status === "failed" || job.status === "completed" || job.status === "cancelled")) {
      job.status = "active";
      job.enabled = true;
    }
    if (patch.schedule !== undefined) {
      const schedule =
        patch.schedule.kind === "cron"
          ? { kind: "cron" as const, expr: assertValidCronExpr(patch.schedule.expr) }
          : patch.schedule;
      job.schedule = schedule;
      job.nextRunAt = computeNextRunAt(schedule, timeZone, now);
      job.retryCount = 0;
      // 改调度后重新进入可跑状态
      if (job.status === "completed" || job.status === "cancelled" || job.status === "failed") {
        job.status = "active";
        if (patch.enabled === undefined) job.enabled = true;
      }
    }
    job.updatedAt = now.toISOString();
    persist();
    return job;
  }

  function markJobRunning(id: string, now = new Date()): ScheduledJob | undefined {
    const job = jobs.get(id);
    if (!job) return undefined;
    job.lastRunAt = now.toISOString();
    job.lastStatus = "running";
    job.updatedAt = now.toISOString();
    persist();
    return job;
  }

  function completeJobRun(
    id: string,
    result: { ok: boolean; response?: string; error?: string },
    now = new Date(),
  ): ScheduledJob | undefined {
    const job = jobs.get(id);
    if (!job) return undefined;
    job.lastFinishedAt = now.toISOString();
    job.runCount += 1;
    if (result.ok) {
      job.lastStatus = "ok";
      job.lastResponse = (result.response ?? "").slice(0, 4_000);
      job.lastError = undefined;
      job.retryCount = 0;
      if (job.deleteOnSuccess) {
        jobs.delete(id);
        persist();
        return { ...job, status: "completed" };
      }
      advanceJob(job, now);
      return jobs.get(id) ?? job;
    }

    job.errorCount += 1;
    job.lastError = (result.error ?? "执行失败").slice(0, 2_000);
    if (job.retryCount < job.maxRetries) {
      job.retryCount += 1;
      job.lastStatus = "retrying";
      job.status = "active";
      job.nextRunAt = new Date(now.getTime() + job.retryIntervalSec * 1000).toISOString();
      job.updatedAt = now.toISOString();
      persist();
      return job;
    }
    job.lastStatus = "error";
    job.status = "failed";
    job.updatedAt = now.toISOString();
    persist();
    return job;
  }

  /** SSE 建连/保活续约；关 TTS 的端仍登记，但不计入 *online。 */
  function touchPresence(input: {
    clientId: string;
    ttsEnabled?: boolean;
    profile?: string;
  }): ClientPresence {
    const now = new Date().toISOString();
    const presence: ClientPresence = {
      clientId: input.clientId,
      lastSeenAt: now,
      ttsEnabled: input.ttsEnabled ?? true,
      profile: input.profile,
    };
    clients.set(input.clientId, presence);
    return presence;
  }

  function disconnectPresence(clientId: string): void {
    clients.delete(clientId);
  }

  /**
   * @deprecated 仅测试兼容；生产改为 SSE touchPresence + pullPending。
   */
  function heartbeat(input: {
    clientId: string;
    ttsEnabled?: boolean;
    profile?: string;
  }): { presence: ClientPresence; pending: Delivery[] } {
    const presence = touchPresence(input);
    return { presence, pending: pullPending(input.clientId) };
  }

  /** *online 只含保活未过期且开启 TTS 的听筒。 */
  function onlineClientIds(now = Date.now()): string[] {
    return [...clients.values()]
      .filter(
        (c) =>
          c.ttsEnabled &&
          now - Date.parse(c.lastSeenAt) <= ONLINE_TTL_MS,
      )
      .map((c) => c.clientId);
  }

  function resolveTargets(job: ScheduledJob, now = Date.now()): string[] {
    if (job.targets.includes("*online")) {
      return onlineClientIds(now);
    }
    return job.targets;
  }

  function enqueueDeliveries(job: ScheduledJob, text: string, now = new Date()): Delivery[] {
    const targets = resolveTargets(job, now.getTime());
    const created: Delivery[] = [];
    if (!targets.length) {
      notifications.push({
        id: randomUUID(),
        jobId: job.id,
        kind: "delivery",
        title: job.title,
        body: `无在线听筒，已进入重试窗：${text}`,
        status: "pending",
        createdAt: now.toISOString(),
      });
      // 占位 pending，待任意听筒 SSE 上线时认领广播
      const orphan: Delivery = {
        id: randomUUID(),
        jobId: job.id,
        clientId: "*online",
        text,
        status: "pending",
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + retryWindowMs).toISOString(),
      };
      deliveries.set(orphan.id, orphan);
      created.push(orphan);
      persist();
      return created;
    }

    for (const clientId of targets) {
      const row: Delivery = {
        id: randomUUID(),
        jobId: job.id,
        clientId,
        text,
        status: "pending",
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + retryWindowMs).toISOString(),
      };
      deliveries.set(row.id, row);
      created.push(row);
    }
    notifications.push({
      id: randomUUID(),
      jobId: job.id,
      kind: "reminder",
      title: job.title,
      body: `已投递至 ${targets.length} 个听筒`,
      status: "pending",
      createdAt: now.toISOString(),
    });
    persist();
    emitDeliveries(created);
    return created;
  }

  function pullPending(clientId: string, now = Date.now()): Delivery[] {
    const out: Delivery[] = [];
    let changed = false;
    // 快照遍历：克隆写入 Map 时不能再被本轮当成「本端 pending」推第二次
    for (const d of [...deliveries.values()]) {
      if (d.status !== "pending") continue;
      if (Date.parse(d.expiresAt) <= now) {
        d.status = "expired";
        d.updatedAt = new Date(now).toISOString();
        notifications.push({
          id: randomUUID(),
          jobId: d.jobId,
          kind: "delivery",
          title: "投递超时",
          body: d.text,
          status: "failed",
          createdAt: new Date(now).toISOString(),
        });
        changed = true;
        continue;
      }
      if (d.clientId === clientId) {
        out.push(d);
        continue;
      }
      // *online 孤儿投递：为每个上线听筒克隆一条，不独占，重试窗内可多端补投
      if (d.clientId === "*online") {
        const existing = [...deliveries.values()].find(
          (row) =>
            row.id !== d.id &&
            row.jobId === d.jobId &&
            row.clientId === clientId &&
            row.text === d.text &&
            (row.status === "pending" || row.status === "delivered"),
        );
        if (existing) {
          if (existing.status === "pending") out.push(existing);
          continue;
        }
        const copy: Delivery = {
          id: randomUUID(),
          jobId: d.jobId,
          clientId,
          text: d.text,
          status: "pending",
          createdAt: new Date(now).toISOString(),
          updatedAt: new Date(now).toISOString(),
          expiresAt: d.expiresAt,
        };
        deliveries.set(copy.id, copy);
        changed = true;
        out.push(copy);
      }
    }
    if (changed) persist();
    return out;
  }

  function ackDelivery(id: string, clientId: string): Delivery | undefined {
    const d = deliveries.get(id);
    if (!d || d.clientId !== clientId) return undefined;
    d.status = "delivered";
    d.updatedAt = new Date().toISOString();
    notifications.push({
      id: randomUUID(),
      jobId: d.jobId,
      kind: "delivery",
      title: "已投递",
      body: `${clientId}: ${d.text}`,
      status: "delivered",
      createdAt: d.updatedAt,
    });
    persist();
    return d;
  }

  function dueJobs(now = new Date()): ScheduledJob[] {
    return listJobs().filter(
      (j) =>
        j.status === "active" &&
        j.enabled &&
        j.lastStatus !== "running" &&
        Date.parse(j.nextRunAt) <= now.getTime(),
    );
  }

  function advanceJob(job: ScheduledJob, now = new Date()): void {
    const current = jobs.get(job.id) ?? job;
    if (current.schedule.kind === "once") {
      current.status = "completed";
      current.enabled = false;
    } else {
      current.nextRunAt = computeNextRunAt(
        current.schedule,
        timeZone,
        new Date(now.getTime() + 1000),
      );
    }
    current.updatedAt = now.toISOString();
    jobs.set(current.id, current);
    persist();
  }

  function failJob(job: ScheduledJob, now = new Date()): void {
    completeJobRun(job.id, { ok: false, error: "fire failed" }, now);
  }

  function listNotifications(limit = 100): NotificationRecord[] {
    return notifications.slice(-limit).reverse();
  }

  function clear(): void {
    jobs.clear();
    deliveries.clear();
    notifications.length = 0;
    clients.clear();
    persist();
  }

  return {
    timeZone,
    retryWindowMs,
    createJob,
    listJobs,
    getJob,
    cancelJob,
    deleteJob,
    patchJob,
    markJobRunning,
    completeJobRun,
    touchPresence,
    disconnectPresence,
    heartbeat,
    setDeliveryListener,
    onlineClientIds,
    enqueueDeliveries,
    pullPending,
    ackDelivery,
    dueJobs,
    advanceJob,
    failJob,
    listNotifications,
    listDeliveries: () => [...deliveries.values()],
    clear,
  };
}

export type SchedulerStore = ReturnType<typeof createSchedulerStore>;
