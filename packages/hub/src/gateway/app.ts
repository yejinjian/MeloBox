import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { streamSSE } from "hono/streaming";
import { z } from "zod";
import { agentSystemPersona } from "../agents/personaCompose.js";
import { runAssistantTurn } from "../agents/runTurn.js";
import { AgentsStore } from "../agents/store.js";
import type { HubConfig } from "../config.js";
import { requiresAuth } from "../config.js";
import { PersonalityError, PersonalitiesStore } from "../db/personalities.js";
import { buildHubDoctorReport } from "../doctor/report.js";
import { InboundError, streamInboundTurn } from "../inbound/handleInbound.js";
import type { OpenAiCompatibleClient } from "../models/openaiCompatible.js";
import { SessionsStore } from "../sessions/store.js";
import { UsageStore } from "../usage/store.js";
import type { SettingsStore } from "../settings/store.js";
import { createDeliveryBus } from "../scheduler/deliveryBus.js";
import type { SchedulerRunner } from "../scheduler/runner.js";
import type { Delivery } from "../scheduler/types.js";
import type { HubWorkspace } from "../workspace.js";
import { mountWebStatic, webDistReady } from "./webStatic.js";

const CreateSessionSchema = z.object({
  mode: z.enum(["agent", "chat"]).optional(),
  title: z.string().min(1).max(80).optional(),
  agentId: z.string().min(1).optional(),
});

const PatchSessionSchema = z.object({
  mode: z.enum(["agent", "chat"]).optional(),
  useCustomConfig: z.boolean().optional(),
  model: z.string().max(120).optional(),
  workspaceSubdir: z.string().max(240).optional(),
  title: z.string().max(80).optional(),
});

const SettingsPatchSchema = z.object({
  timezone: z.string().min(1).max(64).optional(),
  openai: z
    .object({
      baseUrl: z.string().url().optional(),
      apiKey: z.string().optional(),
      model: z.string().min(1).max(120).optional(),
      routerModel: z.string().max(120).optional(),
    })
    .optional(),
  persona: z
    .object({
      name: z.string().min(1).max(64).optional(),
      text: z.string().max(4_000).optional(),
    })
    .optional(),
});

const PostMessageSchema = z.object({
  content: z.string().min(1).max(16_000),
});

const InboundSchema = z.object({
  content: z.string().min(1).max(16_000),
  clientId: z.string().min(1).optional(),
  sessionId: z.string().min(1).optional(),
  agentId: z.string().min(1).optional(),
  mode: z.enum(["agent", "chat"]).optional(),
});

const AgentWriteSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1).max(64),
  persona: z.string().min(1).max(4_000),
  keywords: z.array(z.string()).optional(),
  aliases: z.array(z.string()).optional(),
  skills: z.array(z.string().min(1).max(64)).max(40).optional(),
  personalityId: z.string().trim().min(1).max(64).optional(),
  customPersonality: z.string().max(4_000).optional(),
  model: z.string().optional(),
});

const PersonalityWriteSchema = z.object({
  id: z.string().trim().min(1).max(64).optional(),
  name: z.string().trim().min(1).max(64),
  description: z.string().trim().min(1).max(2_000),
  traits: z.array(z.string().trim().min(1).max(32)).max(20),
  speakingStyle: z.string().trim().min(1).max(4_000),
});

const SkillEnabledSchema = z.object({
  enabled: z.boolean(),
});

const SkillImportSchema = z.object({
  slug: z.string().min(1).max(64),
  markdown: z.string().min(1),
});

const WikiWriteSchema = z.object({
  slug: z.string().min(1).max(120),
  title: z.string().max(120).optional(),
  content: z.string().min(1).max(100_000),
});

const ScheduleSchema = z.union([
  z.object({ kind: z.literal("once"), at: z.string().min(1) }),
  z.object({
    kind: z.literal("daily"),
    hour: z.number().int().min(0).max(23),
    minute: z.number().int().min(0).max(59),
  }),
  z.object({
    kind: z.literal("weekdays"),
    hour: z.number().int().min(0).max(23),
    minute: z.number().int().min(0).max(59),
  }),
  z.object({
    kind: z.literal("weekly"),
    dow: z.array(z.number().int().min(0).max(6)).min(1),
    hour: z.number().int().min(0).max(23),
    minute: z.number().int().min(0).max(59),
  }),
  z.object({ kind: z.literal("cron"), expr: z.string().min(1).max(120) }),
]);

const CreateJobSchema = z.object({
  type: z.enum(["reminder", "agent_run"]),
  title: z.string().min(1).max(120),
  text: z.string().min(1).max(8_000),
  schedule: ScheduleSchema,
  targets: z.array(z.string()).optional(),
  agentId: z.string().optional(),
  sessionId: z.string().optional(),
  injectToSession: z.boolean().optional(),
  enabled: z.boolean().optional(),
  maxRetries: z.number().int().min(0).max(20).optional(),
  retryIntervalSec: z.number().int().min(1).max(86_400).optional(),
  deleteOnSuccess: z.boolean().optional(),
  linkContext: z.boolean().optional(),
});

const PatchJobSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  text: z.string().min(1).max(8_000).optional(),
  schedule: ScheduleSchema.optional(),
  targets: z.array(z.string()).optional(),
  agentId: z.string().optional(),
  sessionId: z.string().optional(),
  injectToSession: z.boolean().optional(),
  enabled: z.boolean().optional(),
  maxRetries: z.number().int().min(0).max(20).optional(),
  retryIntervalSec: z.number().int().min(1).max(86_400).optional(),
  deleteOnSuccess: z.boolean().optional(),
  linkContext: z.boolean().optional(),
  status: z.enum(["active", "cancelled"]).optional(),
});

const ClientEventsQuerySchema = z.object({
  clientId: z.string().min(1),
  ttsEnabled: z
    .union([z.literal("true"), z.literal("false"), z.boolean()])
    .optional()
    .transform((v) => {
      if (v === undefined) return true;
      if (typeof v === "boolean") return v;
      return v === "true";
    }),
  profile: z.string().optional(),
});

const SSE_KEEPALIVE_MS = 15_000;

export function createApp(deps: {
  config: HubConfig;
  llm: OpenAiCompatibleClient;
  workspace: HubWorkspace;
  settings?: SettingsStore;
  runner?: SchedulerRunner;
}): Hono {
  const app = new Hono();
  const { workspace } = deps;
  const scheduler = workspace.scheduler;
  const settings = deps.settings;
  const runner = deps.runner;
  const deliveryBus = createDeliveryBus();
  /** 同一 clientId 只保留最新一条 SSE，避免双连接抢投递。 */
  const activeClientStreams = new Map<string, { close: () => void }>();

  scheduler.setDeliveryListener((rows) => {
    for (const row of rows) {
      deliveryBus.publish(row.clientId, row);
    }
  });

  app.use(
    "/api/*",
    cors({
      origin: "*",
      allowHeaders: ["Content-Type", "Authorization"],
    }),
  );

  app.use("/api/*", async (c, next) => {
    const path = new URL(c.req.url).pathname;
    // health/doctor 始终可探活，便于局域网与部署体检
    if (path === "/api/health" || path === "/api/doctor") {
      await next();
      return;
    }
    if (!requiresAuth(deps.config)) {
      await next();
      return;
    }
    const expected = deps.config.remoteAccess.token!;
    const header = c.req.header("authorization") ?? "";
    const bearer = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (bearer !== expected) {
      return c.json({ error: { code: "unauthorized", message: "无效令牌" } }, 401);
    }
    await next();
  });

  app.get("/api/health", (c) => {
    const openai = settings?.getOpenAi() ?? deps.config.openai;
    return c.json({
      ok: true,
      service: "melobox-hub",
      llmConfigured: Boolean(openai.apiKey),
      model: openai.model,
      defaultAgentId: AgentsStore.getDefaultId(),
      skills: workspace.skills.list().length,
      wikiPages: workspace.wiki.list().length,
      remoteAccess: deps.config.remoteAccess.enabled,
      authRequired: requiresAuth(deps.config),
      timezone: settings?.getTimezone() ?? deps.config.timezone,
      webDist: webDistReady(deps.config.webDistDir),
    });
  });

  app.get("/api/doctor", (c) => c.json(buildHubDoctorReport(deps.config, workspace)));

  app.get("/api/settings", (c) => {
    if (!settings) {
      return c.json({
        timezone: deps.config.timezone,
        dataDir: deps.config.dataDir,
        openai: {
          baseUrl: deps.config.openai.baseUrl,
          model: deps.config.openai.model,
          routerModel: deps.config.openai.routerModel ?? "",
          apiKeyConfigured: Boolean(deps.config.openai.apiKey),
        },
        persona: {
          agentId: AgentsStore.getDefaultId(),
          name: AgentsStore.get(AgentsStore.getDefaultId())?.name ?? "小盒",
          text: AgentsStore.get(AgentsStore.getDefaultId())?.persona ?? "",
        },
      });
    }
    return c.json(settings.getPublic());
  });

  app.patch("/api/settings", async (c) => {
    if (!settings) {
      return c.json({ error: { code: "unavailable", message: "设置存储未启用" } }, 503);
    }
    const body = SettingsPatchSchema.parse(await c.req.json());
    return c.json(settings.update(body));
  });

  app.get("/api/agents", (c) =>
    c.json({
      defaultAgentId: AgentsStore.getDefaultId(),
      items: AgentsStore.list(),
    }),
  );

  app.post("/api/agents", async (c) => {
    const body = AgentWriteSchema.parse(await c.req.json());
    try {
      const agent = AgentsStore.create(body);
      return c.json(agent, 201);
    } catch (err) {
      return c.json(
        { error: { code: "conflict", message: err instanceof Error ? err.message : "创建失败" } },
        409,
      );
    }
  });

  app.get("/api/agents/:id", (c) => {
    const agent = AgentsStore.get(c.req.param("id"));
    if (!agent) {
      return c.json({ error: { code: "not_found", message: "Agent 不存在" } }, 404);
    }
    return c.json(agent);
  });

  app.patch("/api/agents/:id", async (c) => {
    const body = AgentWriteSchema.partial().parse(await c.req.json());
    const agent = AgentsStore.update(c.req.param("id"), body);
    if (!agent) {
      return c.json({ error: { code: "not_found", message: "Agent 不存在" } }, 404);
    }
    return c.json(agent);
  });

  app.get("/api/personalities", (c) => c.json({ items: PersonalitiesStore.listActive() }));

  app.post("/api/personalities", async (c) => {
    const body = PersonalityWriteSchema.parse(await c.req.json());
    try {
      const personality = PersonalitiesStore.create(body);
      return c.json(personality, 201);
    } catch (err) {
      if (err instanceof PersonalityError && err.code === "conflict") {
        return c.json({ error: { code: "conflict", message: err.message } }, 409);
      }
      throw err;
    }
  });

  app.patch("/api/personalities/:id", async (c) => {
    const body = PersonalityWriteSchema.partial().parse(await c.req.json());
    try {
      const personality = PersonalitiesStore.update(c.req.param("id"), body);
      if (!personality) {
        return c.json({ error: { code: "not_found", message: "性格不存在" } }, 404);
      }
      return c.json(personality);
    } catch (err) {
      if (err instanceof PersonalityError && err.code === "builtin") {
        return c.json({ error: { code: "forbidden", message: err.message } }, 403);
      }
      throw err;
    }
  });

  app.post("/api/agents/:id/default", (c) => {
    const id = c.req.param("id");
    if (!AgentsStore.get(id)) {
      return c.json({ error: { code: "not_found", message: "Agent 不存在" } }, 404);
    }
    AgentsStore.setDefaultId(id);
    return c.json({ defaultAgentId: id });
  });

  app.get("/api/skills", (c) => c.json({ items: workspace.skills.list() }));

  app.get("/api/skills/:slug", (c) => {
    const skill = workspace.skills.get(c.req.param("slug"));
    if (!skill) {
      return c.json({ error: { code: "not_found", message: "技能不存在" } }, 404);
    }
    return c.json(skill);
  });

  app.patch("/api/skills/:slug", async (c) => {
    const body = SkillEnabledSchema.parse(await c.req.json());
    const skill = workspace.skills.setEnabled(c.req.param("slug"), body.enabled);
    if (!skill) {
      return c.json({ error: { code: "not_found", message: "技能不存在" } }, 404);
    }
    return c.json(skill);
  });

  app.post("/api/skills/import", async (c) => {
    const body = SkillImportSchema.parse(await c.req.json());
    try {
      const skill = workspace.skills.writeSkill(body.slug, body.markdown);
      return c.json(skill, 201);
    } catch (err) {
      return c.json(
        {
          error: {
            code: "validation_error",
            message: err instanceof Error ? err.message : "导入失败",
          },
        },
        400,
      );
    }
  });

  app.get("/api/wiki", (c) => {
    const q = c.req.query("q");
    const items = q ? workspace.wiki.search(q) : workspace.wiki.list();
    return c.json({ items });
  });

  app.get("/api/wiki/:slug", (c) => {
    const page = workspace.wiki.read(c.req.param("slug"));
    if (!page) {
      return c.json({ error: { code: "not_found", message: "笔记不存在" } }, 404);
    }
    return c.json(page);
  });

  app.post("/api/wiki", async (c) => {
    const body = WikiWriteSchema.parse(await c.req.json());
    try {
      const page = workspace.wiki.write(body);
      return c.json(page, 201);
    } catch (err) {
      return c.json(
        {
          error: {
            code: "validation_error",
            message: err instanceof Error ? err.message : "写入失败",
          },
        },
        400,
      );
    }
  });

  app.get("/api/usage", (c) =>
    c.json({
      summary: UsageStore.summary(),
      items: UsageStore.list(100),
    }),
  );

  app.get("/api/sessions", (c) => c.json({ items: SessionsStore.list() }));

  app.post("/api/sessions", async (c) => {
    const body = CreateSessionSchema.parse(await c.req.json().catch(() => ({})));
    if (body.agentId && !AgentsStore.get(body.agentId)) {
      return c.json({ error: { code: "not_found", message: "Agent 不存在" } }, 404);
    }
    const session = SessionsStore.create(body);
    return c.json(session, 201);
  });

  app.get("/api/sessions/:id", (c) => {
    const session = SessionsStore.get(c.req.param("id"));
    if (!session) {
      return c.json({ error: { code: "not_found", message: "会话不存在" } }, 404);
    }
    return c.json(session);
  });

  app.patch("/api/sessions/:id", async (c) => {
    const body = PatchSessionSchema.parse(await c.req.json());
    const id = c.req.param("id");
    let session = SessionsStore.get(id);
    if (!session) {
      return c.json({ error: { code: "not_found", message: "会话不存在" } }, 404);
    }
    if (body.mode) {
      session = SessionsStore.setMode(id, body.mode) ?? session;
    }
    if (
      body.useCustomConfig !== undefined ||
      body.model !== undefined ||
      body.workspaceSubdir !== undefined ||
      body.title !== undefined
    ) {
      session =
        SessionsStore.patch(id, {
          useCustomConfig: body.useCustomConfig,
          model: body.model,
          workspaceSubdir: body.workspaceSubdir,
          title: body.title,
        }) ?? session;
    }
    return c.json(session);
  });

  app.post("/api/sessions/:id/messages", async (c) => {
    const session = SessionsStore.get(c.req.param("id"));
    if (!session) {
      return c.json({ error: { code: "not_found", message: "会话不存在" } }, 404);
    }

    const body = PostMessageSchema.parse(await c.req.json());
    const agent = AgentsStore.get(session.agentId);
    const defaultModel = settings?.getOpenAi().model ?? deps.config.openai.model;
    const model =
      (session.useCustomConfig && session.model) || agent?.model || defaultModel;
    const llmConfigured = Boolean(
      settings?.getOpenAi().apiKey ?? deps.config.openai.apiKey,
    );

    return streamSSE(c, async (stream) => {
      try {
        for await (const event of runAssistantTurn({
          session,
          userText: body.content,
          client: deps.llm,
          model,
          persona: agentSystemPersona(agent),
          skills: workspace.skills,
          skillSlugs: agent?.skills ?? [],
          wiki: workspace.wiki,
          workspaceDir: workspace.workspaceDir,
          scheduler,
          llmConfigured,
        })) {
          if (event.type === "tool") {
            await stream.writeSSE({
              event: "tool",
              data: JSON.stringify({ name: event.name, output: event.output }),
            });
            continue;
          }
          await stream.writeSSE({ event: "token", data: JSON.stringify({ token: event.token }) });
        }
        await stream.writeSSE({ event: "done", data: "{}" });
      } catch (err) {
        const message = err instanceof Error ? err.message : "生成失败";
        await stream.writeSSE({
          event: "error",
          data: JSON.stringify({ message }),
        });
      }
    });
  });

  /** 会话附件：写入 workspace/uploads，返回可引用相对路径。 */
  app.post("/api/uploads", async (c) => {
    const body = await c.req.parseBody();
    const file = body.file;
    if (!file || typeof file === "string") {
      return c.json({ error: { code: "validation_error", message: "缺少 file" } }, 400);
    }
    const original = file.name || "upload.bin";
    const safeName = original.replace(/[^\w.\-\u4e00-\u9fff]+/g, "_").slice(0, 120);
    const rel = path.join("uploads", `${randomUUID()}-${safeName}`);
    const abs = path.join(workspace.workspaceDir, rel);
    const buf = Buffer.from(await file.arrayBuffer());
    writeFileSync(abs, buf);
    return c.json({ name: original, path: rel, size: buf.length }, 201);
  });

  app.get("/api/jobs", (c) => c.json({ items: scheduler.listJobs() }));

  app.post("/api/jobs", async (c) => {
    const body = CreateJobSchema.parse(await c.req.json());
    const job = scheduler.createJob(body);
    return c.json(job, 201);
  });

  app.get("/api/jobs/:id", (c) => {
    const job = scheduler.getJob(c.req.param("id"));
    if (!job) {
      return c.json({ error: { code: "not_found", message: "任务不存在" } }, 404);
    }
    return c.json(job);
  });

  app.patch("/api/jobs/:id", async (c) => {
    const body = PatchJobSchema.parse(await c.req.json());
    const job = scheduler.patchJob(c.req.param("id"), body);
    if (!job) {
      return c.json({ error: { code: "not_found", message: "任务不存在或不可改" } }, 404);
    }
    return c.json(job);
  });

  /** 软取消：保留记录，status=cancelled */
  app.post("/api/jobs/:id/cancel", (c) => {
    const job = scheduler.cancelJob(c.req.param("id"));
    if (!job) {
      return c.json({ error: { code: "not_found", message: "任务不存在" } }, 404);
    }
    return c.json(job);
  });

  /** 硬删除：从存储移除 */
  app.delete("/api/jobs/:id", (c) => {
    const job = scheduler.deleteJob(c.req.param("id"));
    if (!job) {
      return c.json({ error: { code: "not_found", message: "任务不存在" } }, 404);
    }
    return c.json(job);
  });

  /** 立即执行一次（不改 schedule） */
  app.post("/api/jobs/:id/run", async (c) => {
    if (!runner) {
      return c.json({ error: { code: "unavailable", message: "调度器未就绪" } }, 503);
    }
    const id = c.req.param("id");
    if (!scheduler.getJob(id)) {
      return c.json({ error: { code: "not_found", message: "任务不存在" } }, 404);
    }
    try {
      const job = await runner.runJobNow(id);
      return c.json(job);
    } catch (err) {
      const message = err instanceof Error ? err.message : "执行失败";
      const job = scheduler.getJob(id);
      return c.json({ error: { code: "run_failed", message }, job }, 500);
    }
  });

  app.get("/api/notifications", (c) =>
    c.json({ items: scheduler.listNotifications(100) }),
  );

  /**
   * 听筒事件流：SSE 长连接承载 delivery 推送与在线保活。
   * 建连时冲刷 pending；之后 enqueue 即时推；定期 ping 续约 lastSeenAt。
   */
  app.get("/api/clients/events", (c) => {
    const query = ClientEventsQuerySchema.parse({
      clientId: c.req.query("clientId"),
      ttsEnabled: c.req.query("ttsEnabled"),
      profile: c.req.query("profile") ?? undefined,
    });
    const { clientId, ttsEnabled, profile } = query;

    return streamSSE(c, async (stream) => {
      let closed = false;
      let unsub: (() => void) | null = null;
      const close = () => {
        if (closed) return;
        closed = true;
        unsub?.();
        unsub = null;
        // 仅当前活跃连接离线时清 presence，避免被顶替的旧连接误踢新连接
        if (activeClientStreams.get(clientId)?.close === close) {
          activeClientStreams.delete(clientId);
          scheduler.disconnectPresence(clientId);
        }
      };

      const previous = activeClientStreams.get(clientId);
      activeClientStreams.set(clientId, { close });
      previous?.close();

      scheduler.touchPresence({ clientId, ttsEnabled, profile });

      const pending = scheduler.pullPending(clientId);
      for (const delivery of pending) {
        if (closed) return;
        await stream.writeSSE({
          event: "delivery",
          data: JSON.stringify(delivery),
        });
      }

      const inbound: Delivery[] = [];
      let wake: (() => void) | null = null;
      unsub = deliveryBus.subscribe(clientId, (delivery) => {
        inbound.push(delivery);
        wake?.();
      });

      stream.onAbort(() => {
        close();
      });

      while (!closed) {
        while (inbound.length && !closed) {
          const delivery = inbound.shift()!;
          await stream.writeSSE({
            event: "delivery",
            data: JSON.stringify(delivery),
          });
        }
        if (closed) break;

        scheduler.touchPresence({ clientId, ttsEnabled, profile });
        await stream.writeSSE({ event: "ping", data: "{}" });

        await new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, SSE_KEEPALIVE_MS);
          wake = () => {
            clearTimeout(timer);
            resolve();
          };
        });
        wake = null;
      }

      close();
    });
  });

  app.post("/api/deliveries/:id/ack", async (c) => {
    const clientId = z
      .object({ clientId: z.string().min(1) })
      .parse(await c.req.json()).clientId;
    const delivery = scheduler.ackDelivery(c.req.param("id"), clientId);
    if (!delivery) {
      return c.json({ error: { code: "not_found", message: "投递不存在" } }, 404);
    }
    return c.json(delivery);
  });

  /** MCP 同构薄门：暴露与 Skill 相同的任务能力面（演示级）。 */
  app.get("/api/mcp/tasks/tools", (c) =>
    c.json({
      tools: [
        { name: "tasks_create", description: "创建 reminder 或 agent_run" },
        { name: "tasks_list", description: "列出调度任务" },
        { name: "tasks_update", description: "更新任务" },
        { name: "tasks_cancel", description: "软取消任务" },
        { name: "tasks_delete", description: "硬删除任务" },
      ],
    }),
  );

  app.post("/api/mcp/tasks/call", async (c) => {
    const body = z
      .object({
        name: z.enum([
          "tasks_create",
          "tasks_list",
          "tasks_update",
          "tasks_cancel",
          "tasks_delete",
        ]),
        arguments: z.record(z.unknown()).optional(),
      })
      .parse(await c.req.json());

    if (body.name === "tasks_list") {
      return c.json({ content: scheduler.listJobs() });
    }
    if (body.name === "tasks_cancel") {
      const id = String(body.arguments?.id ?? "");
      const job = scheduler.cancelJob(id);
      if (!job) {
        return c.json({ error: { message: "任务不存在" } }, 404);
      }
      return c.json({ content: job });
    }
    if (body.name === "tasks_delete") {
      const id = String(body.arguments?.id ?? "");
      const job = scheduler.deleteJob(id);
      if (!job) {
        return c.json({ error: { message: "任务不存在" } }, 404);
      }
      return c.json({ content: job });
    }
    if (body.name === "tasks_update") {
      const id = String(body.arguments?.id ?? "");
      const { id: _id, ...rest } = body.arguments ?? {};
      const job = scheduler.patchJob(id, PatchJobSchema.parse(rest));
      if (!job) {
        return c.json({ error: { message: "任务不存在或不可改" } }, 404);
      }
      return c.json({ content: job });
    }
    const created = CreateJobSchema.parse(body.arguments);
    return c.json({ content: scheduler.createJob(created) }, 201);
  });

  app.post("/api/inbound", async (c) => {
    const body = InboundSchema.parse(await c.req.json());

    return streamSSE(c, async (stream) => {
      try {
        const openai = settings?.getOpenAi() ?? {
          ...deps.config.openai,
          routerModel: deps.config.openai.routerModel ?? "",
        };
        for await (const event of streamInboundTurn(body, {
          llm: deps.llm,
          config: deps.config,
          workspace,
          routerModel: openai.routerModel,
          llmConfigured: Boolean(openai.apiKey),
        })) {
          if (event.type === "meta") {
            await stream.writeSSE({ event: "meta", data: JSON.stringify(event.meta) });
            continue;
          }
          if (event.type === "tool") {
            await stream.writeSSE({
              event: "tool",
              data: JSON.stringify({ name: event.name, output: event.output }),
            });
            continue;
          }
          await stream.writeSSE({ event: "token", data: JSON.stringify({ token: event.token }) });
        }
        await stream.writeSSE({ event: "done", data: "{}" });
      } catch (err) {
        if (err instanceof InboundError) {
          await stream.writeSSE({
            event: "error",
            data: JSON.stringify({ code: err.code, message: err.message }),
          });
          return;
        }
        const message = err instanceof Error ? err.message : "入站失败";
        await stream.writeSSE({
          event: "error",
          data: JSON.stringify({ message }),
        });
      }
    });
  });

  app.onError((err, c) => {
    if (err instanceof z.ZodError) {
      return c.json(
        { error: { code: "validation_error", message: err.issues[0]?.message ?? "参数无效" } },
        400,
      );
    }
    console.error(err);
    return c.json({ error: { code: "internal", message: "内部错误" } }, 500);
  });

  // API 之后挂载工作台；目录不存在时跳过（测试 / 未 build web）
  mountWebStatic(app, deps.config.webDistDir);

  return app;
}
