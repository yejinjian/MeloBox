import { z } from "zod";

export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

declare global {
  interface Window {
    __MELOBOX_HUB_BASE__?: string;
    __MELOBOX_CONTROL_PORT__?: number;
  }
}

/** 浏览器走 Vite 代理（空基址）；Tauri release / 直连时用注入的 Hub URL。 */
export function resolveApiUrl(path: string): string {
  const base =
    (typeof window !== "undefined" ? window.__MELOBOX_HUB_BASE__ : undefined) ||
    (import.meta.env.VITE_HUB_BASE as string | undefined) ||
    "";
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (!base) return normalized;
  return `${String(base).replace(/\/$/, "")}${normalized}`;
}

async function parseJson(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError("响应不是合法 JSON", res.status);
  }
}

export async function getJson<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const res = await fetch(resolveApiUrl(path));
  const body = await parseJson(res);
  if (!res.ok) {
    throw new HttpError(extractMessage(body) ?? `请求失败 (${res.status})`, res.status);
  }
  return schema.parse(body);
}

export async function postJson<T>(
  path: string,
  payload: unknown,
  schema: z.ZodType<T>,
): Promise<T> {
  const res = await fetch(resolveApiUrl(path), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await parseJson(res);
  if (!res.ok) {
    throw new HttpError(extractMessage(body) ?? `请求失败 (${res.status})`, res.status);
  }
  return schema.parse(body);
}

export async function patchJson<T>(
  path: string,
  payload: unknown,
  schema: z.ZodType<T>,
): Promise<T> {
  const res = await fetch(resolveApiUrl(path), {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await parseJson(res);
  if (!res.ok) {
    throw new HttpError(extractMessage(body) ?? `请求失败 (${res.status})`, res.status);
  }
  return schema.parse(body);
}

export async function deleteJson<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const res = await fetch(resolveApiUrl(path), { method: "DELETE" });
  const body = await parseJson(res);
  if (!res.ok) {
    throw new HttpError(extractMessage(body) ?? `请求失败 (${res.status})`, res.status);
  }
  return schema.parse(body);
}

/** SSE 业务流：不走 JSON schema，由调用方解析 event 帧。 */
export async function postSse(
  path: string,
  payload: unknown,
  onEvent: (event: string, data: string) => void,
): Promise<void> {
  const res = await fetch(resolveApiUrl(path), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok || !res.body) {
    const body = await parseJson(res).catch(() => null);
    throw new HttpError(extractMessage(body) ?? `流式请求失败 (${res.status})`, res.status);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let eventName = "message";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split("\n");
    buffer = chunks.pop() ?? "";

    for (const rawLine of chunks) {
      const line = rawLine.replace(/\r$/, "");
      if (!line) {
        eventName = "message";
        continue;
      }
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
        continue;
      }
      if (line.startsWith("data:")) {
        onEvent(eventName, line.slice(5).trim());
      }
    }
  }
}

function extractMessage(body: unknown): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  const error = (body as { error?: { message?: string } }).error;
  return error?.message;
}

/** multipart 上传：不做 zod 校验文件体，仅校验 JSON 响应。 */
export async function postFormData<T>(
  path: string,
  form: FormData,
  schema: z.ZodType<T>,
): Promise<T> {
  const res = await fetch(resolveApiUrl(path), { method: "POST", body: form });
  const body = await parseJson(res);
  if (!res.ok) {
    throw new HttpError(extractMessage(body) ?? `上传失败 (${res.status})`, res.status);
  }
  return schema.parse(body);
}
