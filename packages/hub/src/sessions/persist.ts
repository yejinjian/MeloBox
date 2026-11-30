import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Session } from "./types.js";

export function sessionsFile(dataDir: string): string {
  return path.join(path.resolve(dataDir), "sessions.json");
}

export function loadSessions(dataDir: string): Session[] {
  const file = sessionsFile(dataDir);
  if (!existsSync(file)) return [];
  try {
    const raw = JSON.parse(readFileSync(file, "utf8")) as { items?: Session[] };
    return Array.isArray(raw.items) ? raw.items : [];
  } catch {
    return [];
  }
}

export function saveSessions(dataDir: string, sessions: Session[]): void {
  const file = sessionsFile(dataDir);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ items: sessions }, null, 2), "utf8");
}
