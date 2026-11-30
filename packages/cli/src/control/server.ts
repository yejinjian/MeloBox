import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { z } from "zod";
import type { CliConfig } from "../config.js";

export interface ControlHandlers {
  getStatus: () => Record<string, unknown> | Promise<Record<string, unknown>>;
  reload: () => void | Promise<void>;
  say: (text: string) => Promise<void>;
  /** 注入文本并触发一轮（跳过真实采音）。 */
  utterance: (text: string) => Promise<{ reply: string }>;
  wake: () => void;
  shutdown: () => void;
}

export function createControlApp(handlers: ControlHandlers): Hono {
  const app = new Hono();

  app.get("/status", async (c) => c.json(await handlers.getStatus()));

  app.post("/reload", async (c) => {
    await handlers.reload();
    return c.json({ ok: true });
  });

  app.post("/say", async (c) => {
    const body = z.object({ text: z.string().min(1) }).parse(await c.req.json());
    await handlers.say(body.text);
    return c.json({ ok: true });
  });

  app.post("/utterance", async (c) => {
    const body = z.object({ text: z.string().min(1) }).parse(await c.req.json());
    const result = await handlers.utterance(body.text);
    return c.json({ ok: true, ...result });
  });

  app.post("/wake", (c) => {
    handlers.wake();
    return c.json({ ok: true });
  });

  app.post("/shutdown", (c) => {
    handlers.shutdown();
    return c.json({ ok: true });
  });

  app.onError((err, c) => {
    if (err instanceof z.ZodError) {
      return c.json({ error: { message: err.issues[0]?.message ?? "参数无效" } }, 400);
    }
    const message = err instanceof Error ? err.message : "控制口错误";
    return c.json({ error: { message } }, 500);
  });

  return app;
}

export function startControlServer(opts: {
  config: CliConfig;
  handlers: ControlHandlers;
}): { close: () => Promise<void> } {
  const app = createControlApp(opts.handlers);
  const server = serve({
    fetch: app.fetch,
    hostname: "127.0.0.1",
    port: opts.config.controlPort,
  });

  console.log(
    `[control] http://127.0.0.1:${opts.config.controlPort} (status/reload/say/utterance)`,
  );

  return {
    close: () =>
      new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}
