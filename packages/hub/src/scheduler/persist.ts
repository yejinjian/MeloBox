import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  normalizeScheduledJob,
  type Delivery,
  type NotificationRecord,
  type ScheduledJob,
} from "./types.js";

/** 与 sessions.json 同级，落在 dataDir 根目录。 */
export interface SchedulerSnapshot {
  jobs: ScheduledJob[];
  deliveries: Delivery[];
  notifications: NotificationRecord[];
}

export function schedulerFile(dataDir: string): string {
  return path.join(path.resolve(dataDir), "scheduler.json");
}

export function loadSchedulerSnapshot(dataDir: string): SchedulerSnapshot {
  const file = schedulerFile(dataDir);
  if (!existsSync(file)) {
    return { jobs: [], deliveries: [], notifications: [] };
  }
  const raw = readJson(file);
  if (!isRecord(raw)) throw new Error(`无法读取 ${file}: 根节点不是对象`);
  return {
    jobs: parseRecords<ScheduledJob>(raw.jobs, "jobs", file).map(normalizeScheduledJob),
    deliveries: parseRecords<Delivery>(raw.deliveries, "deliveries", file),
    notifications: parseRecords<NotificationRecord>(raw.notifications, "notifications", file),
  };
}

export function saveSchedulerSnapshot(dataDir: string, snapshot: SchedulerSnapshot): void {
  writeJsonAtomic(schedulerFile(dataDir), snapshot);
}

function readJson(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as unknown;
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`无法读取 ${file}: ${detail}`);
  }
}

function parseRecords<T extends { id: string }>(value: unknown, label: string, file: string): T[] {
  if (!Array.isArray(value)) throw new Error(`无法读取 ${file}: ${label} 不是数组`);
  return value.map((item, index) => {
    if (!isRecord(item) || typeof item.id !== "string" || item.id.length === 0) {
      throw new Error(`无法读取 ${file}: ${label}[${index}] 缺少 id`);
    }
    return item as T;
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** 先写临时文件再 rename。中断时读到的仍是上一份完整快照，残留的 .tmp 不会被加载。 */
function writeJsonAtomic(file: string, value: unknown): void {
  mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, JSON.stringify(value, null, 2), "utf8");
  renameSync(tmp, file);
}
