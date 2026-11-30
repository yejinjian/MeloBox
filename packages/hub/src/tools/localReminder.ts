import type { SchedulerStore } from "../scheduler/store.js";
import { zonedParts, zonedTimeToUtc } from "../scheduler/zoned.js";
import type { CreateJobInput } from "../scheduler/types.js";

/**
 * 无 Key 时的闹钟/提醒捷径。
 * 「N秒后提醒我…」「提醒我…」「设个闹钟…」，以及「明天早上9点的闹钟」。
 */
export function tryLocalReminderCreate(
  scheduler: SchedulerStore,
  userText: string,
  ctx?: { sessionId?: string; agentId?: string },
): string | null {
  const text = userText.trim();
  const secMatch = text.match(/^(\d+)\s*秒后提醒我\s*(.+)$/u);
  if (secMatch) {
    const delaySec = Math.min(3600, Math.max(1, Number(secMatch[1])));
    const title = secMatch[2]!.trim();
    if (!title) return null;
    const at = new Date(Date.now() + delaySec * 1000).toISOString();
    const job = scheduler.createJob(
      reminderInput(title, at, ctx),
    );
    return `已创建 reminder「${job.title}」，将于 ${delaySec} 秒后触发（${job.nextRunAt}）。`;
  }

  const wall = parseWallReminder(text);
  if (wall) {
    const when = wallFireAt(wall, scheduler.timeZone, new Date());
    if (!when) return null;
    const job = scheduler.createJob(reminderInput(wall.title, when, ctx));
    return `已创建 reminder「${job.title}」，将于 ${job.nextRunAt} 触发。`;
  }

  const plain = text.match(/^(?:提醒我|设个闹钟|定个闹钟)\s*(.+)$/u);
  if (!plain) return null;
  const title = plain[1]!.trim();
  if (!title) return null;
  const at = new Date(Date.now() + 3_000).toISOString();
  const job = scheduler.createJob(reminderInput(title, at, ctx));
  return `已创建 reminder「${job.title}」，将于 3 秒后触发（${job.nextRunAt}）。`;
}

function reminderInput(
  title: string,
  at: string,
  ctx?: { sessionId?: string; agentId?: string },
): CreateJobInput {
  return {
    type: "reminder",
    title,
    text: title,
    schedule: { kind: "once", at },
    sessionId: ctx?.sessionId,
    agentId: ctx?.agentId,
    injectToSession: true,
    deleteOnSuccess: true,
  };
}

const DAY_OFFSET: Record<string, number> = { 今天: 0, 明天: 1, 后天: 2 };

const WALL_RE =
  /^(?:请)?(?:帮我)?(?:设个|定个|设置|提醒我)?\s*(今天|明天|后天)(?:的)?(早上|上午|下午|晚上)?\s*(\d{1,2})(?:[:：](\d{1,2})|点(?:(\d{1,2})分?)?)(.*)$/u;

function parseWallReminder(text: string): {
  day: string;
  period?: string;
  hour: number;
  minute: number;
  title: string;
} | null {
  const match = WALL_RE.exec(text);
  if (!match) return null;
  const minute = Number(match[4] ?? match[5] ?? 0);
  return {
    day: match[1]!,
    period: match[2],
    hour: Number(match[3]),
    minute,
    title: titleFromTail(match[6] ?? ""),
  };
}

function titleFromTail(tail: string): string {
  let rest = tail.trim().replace(/^[的\s，,：:、]+/u, "");
  if (!rest || rest === "闹钟") return "闹钟";
  if (rest.startsWith("闹钟")) {
    rest = rest.slice(2).replace(/^[的\s，,：:、]+/u, "");
    return rest || "闹钟";
  }
  rest = rest.replace(/^(?:提醒我|叫我|提醒)/u, "").trim();
  return rest || "闹钟";
}

function wallFireAt(
  wall: { day: string; period?: string; hour: number; minute: number },
  timeZone: string,
  now: Date,
): string | null {
  const hour = clockHour(wall.hour, wall.period);
  if (hour === null || wall.minute < 0 || wall.minute > 59) return null;
  const offset = DAY_OFFSET[wall.day];
  if (offset === undefined) return null;
  const today = zonedParts(now, timeZone);
  const shifted = new Date(Date.UTC(today.year, today.month - 1, today.day + offset));
  return zonedTimeToUtc(
    {
      year: shifted.getUTCFullYear(),
      month: shifted.getUTCMonth() + 1,
      day: shifted.getUTCDate(),
      hour,
      minute: wall.minute,
      second: 0,
    },
    timeZone,
  ).toISOString();
}

function clockHour(hour: number, period: string | undefined): number | null {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return null;
  if (!period || hour > 12) return hour;
  if (period === "下午") return hour === 12 ? 12 : hour + 12;
  if (period === "晚上") return hour === 12 ? 0 : hour + 12;
  return hour;
}
