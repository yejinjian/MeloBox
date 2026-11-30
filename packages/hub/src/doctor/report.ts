import { AgentsStore } from "../agents/store.js";
import type { HubConfig } from "../config.js";
import { requiresAuth } from "../config.js";
import { webDistReady } from "../gateway/webStatic.js";
import type { HubWorkspace } from "../workspace.js";

export interface DoctorCheck {
  id: string;
  ok: boolean;
  detail: string;
}

export interface DoctorReport {
  ok: boolean;
  service: "melobox-hub";
  checkedAt: string;
  checks: DoctorCheck[];
}

export function buildHubDoctorReport(
  config: HubConfig,
  workspace: HubWorkspace,
): DoctorReport {
  const checks: DoctorCheck[] = [
    {
      id: "bind",
      ok: true,
      detail: `${config.bindHost}:${config.bindPort}`,
    },
    {
      id: "timezone",
      ok: Boolean(config.timezone),
      detail: config.timezone,
    },
    {
      id: "workspace",
      ok: true,
      detail: workspace.workspaceDir,
    },
    {
      id: "skills",
      ok: workspace.skills.list().length >= 5,
      detail: `seeded/enabled count=${workspace.skills.list().length}`,
    },
    {
      id: "agents",
      ok: AgentsStore.list().length >= 1,
      detail: `default=${AgentsStore.getDefaultId()} count=${AgentsStore.list().length}`,
    },
    {
      id: "llm",
      ok: true,
      detail: config.openai.apiKey
        ? `configured model=${config.openai.model}`
        : "MELOBOX_OPENAI_API_KEY missing (mock stream)",
    },
    {
      id: "remoteAccess",
      ok: !config.remoteAccess.enabled || Boolean(config.remoteAccess.token),
      detail: config.remoteAccess.enabled
        ? config.remoteAccess.token
          ? "enabled + token set"
          : "enabled but token missing"
        : "disabled (LAN default)",
    },
    {
      id: "authEnforced",
      ok: true,
      detail: requiresAuth(config) ? "Bearer required" : "open LAN API",
    },
    {
      id: "scheduler",
      ok: true,
      detail: `jobs=${workspace.scheduler.listJobs().length} tz=${workspace.scheduler.timeZone}`,
    },
    {
      id: "webDist",
      ok: true,
      detail: webDistReady(config.webDistDir)
        ? `serving ${config.webDistDir}`
        : `missing index.html at ${config.webDistDir ?? "(unset)"} (API-only)`,
    },
  ];

  return {
    ok: checks.every((c) => c.ok),
    service: "melobox-hub",
    checkedAt: new Date().toISOString(),
    checks,
  };
}
