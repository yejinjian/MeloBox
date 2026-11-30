import { zonedParts, zonedTimeToUtc } from "./zoned.js";

/** 校验标准 5 段 cron：分 时 日 月 周 */
export function assertValidCronExpr(expr: string): string {
  const trimmed = expr.trim().replace(/\s+/g, " ");
  const parts = trimmed.split(" ");
  if (parts.length !== 5) {
    throw new Error("cron 须为 5 段：分 时 日 月 周（如 0 9 * * 1-5）");
  }
  parseField(parts[0]!, 0, 59, "分");
  parseField(parts[1]!, 0, 23, "时");
  parseField(parts[2]!, 1, 31, "日");
  parseField(parts[3]!, 1, 12, "月");
  parseField(parts[4]!, 0, 7, "周"); // 7 视为周日
  return trimmed;
}

export function describeCronExpr(expr: string): string {
  try {
    const e = assertValidCronExpr(expr);
    const [min, hour, dom, mon, dow] = e.split(" ");
    const bits: string[] = [];
    bits.push(min === "*" ? "每分钟" : min?.startsWith("*/") ? `每${min.slice(2)}分钟` : `第${min}分钟`);
    bits.push(hour === "*" ? "每小时" : ` ${hour}点`);
    if (dom !== "*") bits.push(` 日=${dom}`);
    if (mon !== "*") bits.push(` 月=${mon}`);
    if (dow !== "*") bits.push(` 周=${dow}`);
    return bits.join("");
  } catch {
    return expr;
  }
}

/** 从 from 之后找下一次匹配（最多扫 8 天，按分钟步进）。 */
export function nextCronFireAt(expr: string, timeZone: string, from: Date): string {
  const normalized = assertValidCronExpr(expr);
  const [minF, hourF, domF, monF, dowF] = normalized.split(" ").map((p, i) => {
    const ranges: [number, number][] = [
      [0, 59],
      [0, 23],
      [1, 31],
      [1, 12],
      [0, 7],
    ];
    return parseField(p!, ranges[i]![0], ranges[i]![1], "field");
  });

  const minSet = minF!;
  const hourSet = hourF!;
  const domSet = domF!;
  const monSet = monF!;
  const dowSet = dowF!;

  const start = new Date(from.getTime() + 60_000);
  start.setUTCSeconds(0, 0);
  const limit = from.getTime() + 8 * 86_400_000;

  for (let ts = start.getTime(); ts <= limit; ts += 60_000) {
    const probe = new Date(ts);
    const z = zonedParts(probe, timeZone);
    const dow = z.dow === 0 ? 0 : z.dow; // 0=Sun
    if (!matchField(minSet, z.minute)) continue;
    if (!matchField(hourSet, z.hour)) continue;
    if (!matchField(domSet, z.day)) continue;
    if (!matchField(monSet, z.month)) continue;
    if (!matchDow(dowSet, dow)) continue;
    const utc = zonedTimeToUtc(
      {
        year: z.year,
        month: z.month,
        day: z.day,
        hour: z.hour,
        minute: z.minute,
        second: 0,
      },
      timeZone,
    );
    if (utc.getTime() > from.getTime()) return utc.toISOString();
  }
  throw new Error(`cron 在 8 天内无下次执行: ${expr}`);
}

type FieldSet = Set<number>;

function parseField(raw: string, min: number, max: number, label: string): FieldSet {
  const out = new Set<number>();
  for (const piece of raw.split(",")) {
    const stepMatch = /^(.+)\/(\d+)$/.exec(piece);
    const body = stepMatch ? stepMatch[1]! : piece;
    const step = stepMatch ? Number(stepMatch[2]) : 1;
    if (!Number.isInteger(step) || step < 1) throw new Error(`cron ${label} 步长无效`);

    if (body === "*") {
      for (let n = min; n <= max; n += step) out.add(n);
      continue;
    }
    const range = /^(\d+)-(\d+)$/.exec(body);
    if (range) {
      const a = Number(range[1]);
      const b = Number(range[2]);
      if (a < min || b > max || a > b) throw new Error(`cron ${label} 范围无效`);
      for (let n = a; n <= b; n += step) out.add(n);
      continue;
    }
    const n = Number(body);
    if (!Number.isInteger(n) || n < min || n > max) {
      throw new Error(`cron ${label} 值无效: ${body}`);
    }
    out.add(n);
  }
  return out;
}

function matchField(set: FieldSet, value: number): boolean {
  return set.has(value);
}

function matchDow(set: FieldSet, dow: number): boolean {
  // cron 里 0 与 7 都表示周日
  if (set.has(dow)) return true;
  if (dow === 0 && set.has(7)) return true;
  if (dow === 7 && set.has(0)) return true;
  return false;
}
