export function createControlClient(controlPort: number) {
  const base = `http://127.0.0.1:${controlPort}`;

  async function json<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${base}${path}`, {
      ...init,
      headers: {
        "content-type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
    const body = (await res.json().catch(() => ({}))) as T & {
      error?: { message?: string };
    };
    if (!res.ok) {
      throw new Error(body.error?.message ?? `控制口 ${path} 失败 (${res.status})`);
    }
    return body;
  }

  return {
    status: () => json<Record<string, unknown>>("/status"),
    say: (text: string) =>
      json<{ ok: boolean }>("/say", { method: "POST", body: JSON.stringify({ text }) }),
    utterance: (text: string) =>
      json<{ ok: boolean; reply: string }>("/utterance", {
        method: "POST",
        body: JSON.stringify({ text }),
      }),
    wake: () => json<{ ok: boolean }>("/wake", { method: "POST", body: "{}" }),
    shutdown: () => json<{ ok: boolean }>("/shutdown", { method: "POST", body: "{}" }),
  };
}
