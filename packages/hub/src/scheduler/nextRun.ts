import { nextCronFireAt } from "./cron.js";
import type { ScheduleRule } from "./types.js";
import { zonedParts, zonedTimeToUtc } from "./zoned.js";

export { zonedParts, zonedTimeToUtc } from "./zoned.js";

export function computeNextRunAt(
  schedule: ScheduleRule,
  timeZone: string,
  from: Date = new Date(),
): string {
  if (schedule.kind === "once") {
    return onceInstant(schedule.at, timeZone);
  }
  if (schedule.kind === "cron") {
    return nextCronFireAt(schedule.expr, timeZone, from);
  }

  const cursor = new Date(from.getTime());
  // 从当前墙钟往后找最多 8 天
  for (let dayOffset = 0; dayOffset < 8; dayOffset += 1) {
    const probe = new Date(cursor.getTime() + dayOffset * 86_400_000);
    const z = zonedParts(probe, timeZone);
    const candidate = zonedTimeToUtc(
      {
        year: z.year,
        month: z.month,
        day: z.day,
        hour: schedule.hour,
        minute: schedule.minute,
        second: 0,
      },
      timeZone,
    );
    if (candidate.getTime() <= from.getTime()) continue;

    if (schedule.kind === "daily") {
      return candidate.toISOString();
    }
    if (schedule.kind === "weekdays") {
      if (z.dow >= 1 && z.dow <= 5) return candidate.toISOString();
      continue;
    }
    if (schedule.kind === "weekly") {
      if (schedule.dow.includes(z.dow)) return candidate.toISOString();
    }
  }

  throw new Error("无法计算下次执行时间");
}

/**
 * 带 `Z` 或数字偏移的 `at` 是绝对时刻。
 * 没有偏移时是中枢时区墙钟。`new Date` 会按进程本地时区解析，和 daily 不一致。
 */
function onceInstant(at: string, timeZone: string): string {
  const raw = at.trim();
  if (hasExplicitOffset(raw)) {
    const instant = new Date(raw);
    if (Number.isNaN(instant.getTime())) throw new Error(`once.at 无法解析: ${at}`);
    return instant.toISOString();
  }
  const wall = parseNaiveWall(raw);
  if (!wall) {
    throw new Error(`once.at 需要带偏移的时刻，或中枢时区墙钟 YYYY-MM-DDTHH:mm: ${at}`);
  }
  return zonedTimeToUtc(wall, timeZone).toISOString();
}

function hasExplicitOffset(at: string): boolean {
  return /(?:Z|[+-]\d{2}:\d{2}(?::\d{2})?|[+-]\d{4})$/i.test(at);
}

function parseNaiveWall(at: string): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
} | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?$/.exec(at);
  if (!match) return null;
  const parts = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
    second: match[6] ? Number(match[6]) : 0,
  };
  if (
    parts.month < 1 ||
    parts.month > 12 ||
    parts.day < 1 ||
    parts.day > 31 ||
    parts.hour > 23 ||
    parts.minute > 59 ||
    parts.second > 59
  ) {
    return null;
  }
  return parts;
}
