import { randomUUID } from "node:crypto";

export interface UsageRecord {
  id: string;
  at: string;
  kind: "chat" | "route";
  model: string;
  agentId?: string;
  sessionId?: string;
  /** 粗略字符量，非官方 tokenizer。 */
  promptChars: number;
  completionChars: number;
}

export const UsageStore = {
  _records: [] as UsageRecord[],

  record(input: Omit<UsageRecord, "id" | "at"> & { at?: string }): UsageRecord {
    const row: UsageRecord = {
      id: randomUUID(),
      at: input.at ?? new Date().toISOString(),
      kind: input.kind,
      model: input.model,
      agentId: input.agentId,
      sessionId: input.sessionId,
      promptChars: input.promptChars,
      completionChars: input.completionChars,
    };
    this._records.push(row);
    return row;
  },

  list(limit = 100): UsageRecord[] {
    return this._records.slice(-limit).reverse();
  },

  summary(): {
    calls: number;
    promptChars: number;
    completionChars: number;
  } {
    return this._records.reduce(
      (acc, row) => {
        acc.calls += 1;
        acc.promptChars += row.promptChars;
        acc.completionChars += row.completionChars;
        return acc;
      },
      { calls: 0, promptChars: 0, completionChars: 0 },
    );
  },

  clear(): void {
    this._records = [];
  },
};
