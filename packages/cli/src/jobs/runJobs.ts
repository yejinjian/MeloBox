import type { CliCommand } from "../cliArgs.js";
import { createHubClient, type HubJob, type HubJobSchedule } from "../hub/client.js";

type JobsCommand = Extract<CliCommand, { name: "jobs" }>;

export async function runJobsCommand(command: JobsCommand): Promise<void> {
  const hub = createHubClient({ hubUrl: command.hub, token: command.token });

  if (command.action === "list") {
    const items = await hub.listJobs();
    console.log(JSON.stringify({ items }, null, 2));
    return;
  }

  if (command.action === "get") {
    const id = requireId(command);
    const job = await hub.getJob(id);
    console.log(JSON.stringify(job, null, 2));
    return;
  }

  if (command.action === "create") {
    const title = command.title?.trim();
    if (!title) throw new Error("create 需要 --title");
    const type = command.type ?? "reminder";
    const text = (command.text ?? title).trim();
    const schedule = buildSchedule(command);
    const job = await hub.createJob({
      type,
      title,
      text,
      schedule,
      targets: parseTargets(command.targets),
      sessionId: command.sessionId,
      enabled: command.enabled,
      maxRetries: command.maxRetries,
      retryIntervalSec: command.retryIntervalSec,
      deleteOnSuccess: command.deleteOnSuccess,
      linkContext: command.linkContext,
    });
    console.log(JSON.stringify(job, null, 2));
    return;
  }

  if (command.action === "run") {
    const job = await hub.runJob(requireId(command));
    console.log(JSON.stringify(job, null, 2));
    return;
  }

  if (command.action === "enable" || command.action === "disable") {
    const job = await hub.patchJob(requireId(command), {
      enabled: command.action === "enable",
    });
    console.log(JSON.stringify(job, null, 2));
    return;
  }

  if (command.action === "cancel") {
    const job = await hub.cancelJob(requireId(command));
    console.log(JSON.stringify(job, null, 2));
    return;
  }

  if (command.action === "delete") {
    const job = await hub.deleteJob(requireId(command));
    console.log(JSON.stringify(job, null, 2));
    return;
  }

  if (command.action === "patch") {
    const id = requireId(command);
    const patch: Parameters<typeof hub.patchJob>[1] = {};
    if (command.title !== undefined) patch.title = command.title;
    if (command.text !== undefined) patch.text = command.text;
    if (command.sessionId !== undefined) patch.sessionId = command.sessionId;
    if (command.enabled !== undefined) patch.enabled = command.enabled;
    if (command.maxRetries !== undefined) patch.maxRetries = command.maxRetries;
    if (command.retryIntervalSec !== undefined) {
      patch.retryIntervalSec = command.retryIntervalSec;
    }
    if (command.deleteOnSuccess !== undefined) {
      patch.deleteOnSuccess = command.deleteOnSuccess;
    }
    if (command.linkContext !== undefined) patch.linkContext = command.linkContext;
    if (command.targets !== undefined) patch.targets = parseTargets(command.targets);
    if (
      command.cron ||
      command.onceAt ||
      command.delaySec !== undefined ||
      command.scheduleKind ||
      command.hour !== undefined
    ) {
      patch.schedule = buildSchedule(command);
    }
    const job = await hub.patchJob(id, patch);
    console.log(JSON.stringify(job, null, 2));
    return;
  }
}

function requireId(command: JobsCommand): string {
  if (!command.id?.trim()) throw new Error(`${command.action} 需要任务 id`);
  return command.id.trim();
}

function parseTargets(raw?: string): string[] | undefined {
  if (!raw?.trim()) return undefined;
  const parts = raw
    .split(/[,，\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length ? parts : undefined;
}

function buildSchedule(command: JobsCommand): HubJobSchedule {
  if (command.cron || command.scheduleKind === "cron") {
    const expr = command.cron?.trim();
    if (!expr) throw new Error("cron 调度需要 --cron");
    return { kind: "cron", expr };
  }
  if (command.scheduleKind === "daily" || command.scheduleKind === "weekdays") {
    const hour = command.hour ?? 8;
    const minute = command.minute ?? 0;
    return { kind: command.scheduleKind, hour, minute };
  }
  if (command.onceAt) {
    const at = new Date(command.onceAt).toISOString();
    if (Number.isNaN(Date.parse(at))) throw new Error(`无效 --at: ${command.onceAt}`);
    return { kind: "once", at };
  }
  const delay = command.delaySec ?? 60;
  return { kind: "once", at: new Date(Date.now() + delay * 1000).toISOString() };
}

export type { HubJob };
