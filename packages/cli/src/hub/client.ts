export interface HubHealth {
  ok: boolean;
  service: string;
  llmConfigured: boolean;
  model: string;
  defaultAgentId?: string;
}

export interface HubSession {
  id: string;
  mode: "agent" | "chat";
  agentId?: string;
}

export interface InboundMeta {
  sessionId: string;
  agentId: string;
  route: { agentId: string; reason: string; detail?: string };
  background: true;
  clientId?: string;
}

export interface HubDelivery {
  id: string;
  jobId: string;
  clientId: string;
  text: string;
  status: string;
}

export type HubJobSchedule =
  | { kind: "once"; at: string }
  | { kind: "daily"; hour: number; minute: number }
  | { kind: "weekdays"; hour: number; minute: number }
  | { kind: "weekly"; dow: number[]; hour: number; minute: number }
  | { kind: "cron"; expr: string };

export interface HubJob {
  id: string;
  type: "reminder" | "agent_run";
  title: string;
  text: string;
  nextRunAt: string;
  status: string;
  targets: string[];
  schedule?: HubJobSchedule;
  enabled?: boolean;
  sessionId?: string;
  maxRetries?: number;
  retryIntervalSec?: number;
  deleteOnSuccess?: boolean;
  linkContext?: boolean;
  lastStatus?: string;
  runCount?: number;
}

export interface HubCreateJobInput {
  type: "reminder" | "agent_run";
  title: string;
  text: string;
  schedule: HubJobSchedule;
  targets?: string[];
  sessionId?: string;
  enabled?: boolean;
  maxRetries?: number;
  retryIntervalSec?: number;
  deleteOnSuccess?: boolean;
  linkContext?: boolean;
}

export type HubPatchJobInput = Partial<
  Omit<HubCreateJobInput, "type"> & { status?: "active" | "cancelled" }
>;

export function createHubClient(opts: { hubUrl: string; token?: string; clientId?: string }) {
  const base = opts.hubUrl.replace(/\/$/, "");

  function headers(json = true): Record<string, string> {
    const h: Record<string, string> = {};
    if (json) h["content-type"] = "application/json";
    if (opts.token) h.authorization = `Bearer ${opts.token}`;
    return h;
  }

  return {
    async health(): Promise<HubHealth> {
      const res = await fetch(`${base}/api/health`, { headers: headers(false) });
      if (!res.ok) throw new Error(`Hub health 失败 (${res.status})`);
      return (await res.json()) as HubHealth;
    },

    async createSession(mode: "agent" | "chat" = "agent"): Promise<HubSession> {
      const res = await fetch(`${base}/api/sessions`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ mode, title: "听筒会话" }),
      });
      if (!res.ok) throw new Error(`创建会话失败 (${res.status})`);
      return (await res.json()) as HubSession;
    },

    async streamMessage(
      sessionId: string,
      content: string,
      onToken: (token: string) => void,
    ): Promise<string> {
      const res = await fetch(`${base}/api/sessions/${sessionId}/messages`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ content }),
      });
      if (!res.ok || !res.body) {
        throw new Error(`入站失败 (${res.status})`);
      }

      return readAssistantSse(res.body, onToken);
    },

    /**
     * 听筒事件流：阻塞直到连接结束或 signal abort。
     * onDelivery / onPing 串行回调；调用方负责 ack。
     */
    async consumeDeliveryEvents(input: {
      ttsEnabled?: boolean;
      profile?: string;
      signal?: AbortSignal;
      onDelivery: (delivery: HubDelivery) => void | Promise<void>;
      onPing?: () => void | Promise<void>;
    }): Promise<void> {
      const clientId = opts.clientId;
      if (!clientId) throw new Error("events 需要 clientId");
      const url = new URL(`${base}/api/clients/events`);
      url.searchParams.set("clientId", clientId);
      if (input.ttsEnabled !== undefined) {
        url.searchParams.set("ttsEnabled", String(input.ttsEnabled));
      }
      if (input.profile) url.searchParams.set("profile", input.profile);

      const res = await fetch(url, {
        headers: headers(false),
        signal: input.signal,
      });
      if (!res.ok || !res.body) {
        throw new Error(`events 失败 (${res.status})`);
      }

      await readSse(res.body, async (event, data) => {
        if (event === "delivery") {
          try {
            const delivery = JSON.parse(data) as HubDelivery;
            await input.onDelivery(delivery);
          } catch (err) {
            if (err instanceof SyntaxError) return;
            throw err;
          }
          return;
        }
        if (event === "ping") {
          await input.onPing?.();
        }
      });
    },

    async ackDelivery(id: string): Promise<void> {
      const clientId = opts.clientId;
      if (!clientId) throw new Error("ack 需要 clientId");
      const res = await fetch(`${base}/api/deliveries/${id}/ack`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ clientId }),
      });
      if (!res.ok) throw new Error(`ack 失败 (${res.status})`);
    },

    async listJobs(): Promise<HubJob[]> {
      const res = await fetch(`${base}/api/jobs`, { headers: headers(false) });
      if (!res.ok) throw new Error(`列出任务失败 (${res.status})`);
      const body = (await res.json()) as { items: HubJob[] };
      return body.items;
    },

    async getJob(id: string): Promise<HubJob> {
      const res = await fetch(`${base}/api/jobs/${id}`, { headers: headers(false) });
      if (!res.ok) throw new Error(`获取任务失败 (${res.status})`);
      return (await res.json()) as HubJob;
    },

    async createJob(input: HubCreateJobInput): Promise<HubJob> {
      const res = await fetch(`${base}/api/jobs`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error(`创建任务失败 (${res.status}): ${await res.text()}`);
      return (await res.json()) as HubJob;
    },

    async patchJob(id: string, input: HubPatchJobInput): Promise<HubJob> {
      const res = await fetch(`${base}/api/jobs/${id}`, {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error(`更新任务失败 (${res.status}): ${await res.text()}`);
      return (await res.json()) as HubJob;
    },

    async cancelJob(id: string): Promise<HubJob> {
      const res = await fetch(`${base}/api/jobs/${id}/cancel`, {
        method: "POST",
        headers: headers(),
        body: "{}",
      });
      if (!res.ok) throw new Error(`取消任务失败 (${res.status})`);
      return (await res.json()) as HubJob;
    },

    async deleteJob(id: string): Promise<HubJob> {
      const res = await fetch(`${base}/api/jobs/${id}`, {
        method: "DELETE",
        headers: headers(false),
      });
      if (!res.ok) throw new Error(`删除任务失败 (${res.status})`);
      return (await res.json()) as HubJob;
    },

    async runJob(id: string): Promise<HubJob> {
      const res = await fetch(`${base}/api/jobs/${id}/run`, {
        method: "POST",
        headers: headers(),
        body: "{}",
      });
      if (!res.ok) throw new Error(`执行任务失败 (${res.status}): ${await res.text()}`);
      return (await res.json()) as HubJob;
    },

    /** 经 Router 后台接会话；不抢桌面焦点。 */
    async inbound(
      content: string,
      onToken: (token: string) => void,
    ): Promise<{ reply: string; meta?: InboundMeta }> {
      const res = await fetch(`${base}/api/inbound`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          content,
          clientId: opts.clientId,
        }),
      });
      if (!res.ok || !res.body) {
        throw new Error(`入站失败 (${res.status})`);
      }

      let meta: InboundMeta | undefined;
      let assistant = "";
      let streamError: string | undefined;

      await readSse(res.body, (event, data) => {
        if (event === "meta") {
          try {
            meta = JSON.parse(data) as InboundMeta;
          } catch {
            // 忽略坏 meta
          }
          return;
        }
        if (event === "token") {
          try {
            const parsed = JSON.parse(data) as { token?: string };
            if (parsed.token) {
              assistant += parsed.token;
              onToken(parsed.token);
            }
          } catch {
            // 跳过坏帧
          }
          return;
        }
        if (event === "error") {
          try {
            streamError = (JSON.parse(data) as { message?: string }).message ?? "生成失败";
          } catch {
            streamError = "生成失败";
          }
        }
      });

      if (streamError) throw new Error(streamError);
      return { reply: assistant, meta };
    },
  };
}

export type HubClient = ReturnType<typeof createHubClient>;

async function readAssistantSse(
  body: ReadableStream<Uint8Array>,
  onToken: (token: string) => void,
): Promise<string> {
  let assistant = "";
  let streamError: string | undefined;
  await readSse(body, (event, data) => {
    if (event === "token") {
      try {
        const parsed = JSON.parse(data) as { token?: string };
        if (parsed.token) {
          assistant += parsed.token;
          onToken(parsed.token);
        }
      } catch {
        // 跳过坏帧
      }
      return;
    }
    if (event === "error") {
      try {
        streamError = (JSON.parse(data) as { message?: string }).message ?? "生成失败";
      } catch {
        streamError = "生成失败";
      }
    }
  });
  if (streamError) throw new Error(streamError);
  return assistant;
}

async function readSse(
  body: ReadableStream<Uint8Array>,
  onEvent: (event: string, data: string) => void | Promise<void>,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let eventName = "message";
  let dataLines: string[] = [];

  async function flush(): Promise<void> {
    if (!dataLines.length) {
      eventName = "message";
      return;
    }
    const data = dataLines.join("\n");
    dataLines = [];
    const name = eventName;
    eventName = "message";
    await onEvent(name, data);
  }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const raw of lines) {
      const line = raw.replace(/\r$/, "");
      if (!line) {
        await flush();
        continue;
      }
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
        continue;
      }
      if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
  }
  await flush();
}
