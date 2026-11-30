import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const ConfigSchema = z.object({
  bindHost: z.string().default("0.0.0.0"),
  bindPort: z.number().int().positive().default(8787),
  dataDir: z.string().default("./data"),
  timezone: z.string().default("Asia/Shanghai"),
  /** packages/web 构建产物目录；不存在则不挂静态。 */
  webDistDir: z.string().optional(),
  /** 远程访问默认关闭；开启后除 health/doctor 外需 Bearer。 */
  remoteAccess: z.object({
    enabled: z.boolean().default(false),
    token: z.string().optional(),
  }),
  openai: z.object({
    baseUrl: z.string().url().default("https://api.openai.com/v1"),
    apiKey: z.string().optional(),
    model: z.string().default("gpt-4o-mini"),
    /** 规则未命中时的路由模型。空则跳过小模型层。 */
    routerModel: z.string().optional(),
  }),
});

export type HubConfig = z.infer<typeof ConfigSchema>;

function parseBind(raw: string | undefined): { host: string; port: number } {
  const value = raw?.trim() || "0.0.0.0:8787";
  const idx = value.lastIndexOf(":");
  if (idx <= 0) {
    return { host: value, port: 8787 };
  }
  const host = value.slice(0, idx) || "0.0.0.0";
  const port = Number(value.slice(idx + 1));
  return { host, port: Number.isFinite(port) ? port : 8787 };
}

function parseBool(raw: string | undefined): boolean {
  if (!raw) return false;
  return ["1", "true", "yes", "on"].includes(raw.trim().toLowerCase());
}

/** 默认指向 monorepo 内 packages/web/dist（相对本文件位置）。 */
export function defaultWebDistDir(): string {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../web/dist");
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): HubConfig {
  const bind = parseBind(env.MELOBOX_BIND);
  const remoteEnabled = parseBool(env.MELOBOX_REMOTE_ACCESS);
  const token = env.MELOBOX_TOKEN?.trim() || undefined;
  const webDistRaw = env.MELOBOX_WEB_DIST?.trim();

  return ConfigSchema.parse({
    bindHost: bind.host,
    bindPort: bind.port,
    dataDir: env.MELOBOX_DATA_DIR || "./data",
    timezone: env.MELOBOX_TIMEZONE || "Asia/Shanghai",
    webDistDir: webDistRaw ? path.resolve(webDistRaw) : defaultWebDistDir(),
    remoteAccess: {
      enabled: remoteEnabled,
      // 兼容：未开远程时也可带 token（仍不强制）；开启远程时必须用此 token
      token,
    },
    openai: {
      baseUrl: env.MELOBOX_OPENAI_BASE_URL || "https://api.openai.com/v1",
      apiKey: env.MELOBOX_OPENAI_API_KEY || undefined,
      model: env.MELOBOX_OPENAI_MODEL || "gpt-4o-mini",
      routerModel: env.MELOBOX_ROUTER_MODEL?.trim() || undefined,
    },
  });
}

/** 远程开启且配置了 token 时才强制鉴权。 */
export function requiresAuth(config: HubConfig): boolean {
  return Boolean(config.remoteAccess.enabled && config.remoteAccess.token);
}
