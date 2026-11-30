import { ProfileSchema, type Profile } from "./config.js";

export type JobsAction =
  | "list"
  | "get"
  | "create"
  | "run"
  | "enable"
  | "disable"
  | "cancel"
  | "delete"
  | "patch";

export type CliCommand =
  | {
      name: "daemon";
      profile: Profile;
      hub?: string;
      token?: string;
      controlPort?: number;
      configPath?: string;
    }
  | {
      name: "doctor";
      controlPort: number;
      hub?: string;
      token?: string;
      profile?: Profile;
      configPath?: string;
    }
  | {
      name: "say";
      text: string;
      controlPort: number;
    }
  | {
      name: "utterance";
      text: string;
      controlPort: number;
    }
  | {
      name: "jobs";
      action: JobsAction;
      hub: string;
      token?: string;
      id?: string;
      type?: "reminder" | "agent_run";
      title?: string;
      text?: string;
      cron?: string;
      onceAt?: string;
      delaySec?: number;
      hour?: number;
      minute?: number;
      scheduleKind?: "once" | "daily" | "weekdays" | "cron";
      sessionId?: string;
      targets?: string;
      enabled?: boolean;
      maxRetries?: number;
      retryIntervalSec?: number;
      deleteOnSuccess?: boolean;
      linkContext?: boolean;
    }
  | { name: "help" };

export function parseArgs(argv: string[]): CliCommand {
  const args = argv.slice(2);
  const cmd = args[0];

  if (!cmd || cmd === "-h" || cmd === "--help" || cmd === "help") {
    return { name: "help" };
  }

  if (cmd === "daemon") {
    return {
      name: "daemon",
      profile: requireProfile(flagValue(args, "--profile")),
      hub: flagValue(args, "--hub"),
      token: flagValue(args, "--token"),
      controlPort: optionalPort(flagValue(args, "--control-port")),
      configPath: flagValue(args, "--config"),
    };
  }

  if (cmd === "doctor") {
    const profileRaw = flagValue(args, "--profile");
    return {
      name: "doctor",
      controlPort: optionalPort(flagValue(args, "--control-port")) ?? 18787,
      hub: flagValue(args, "--hub"),
      token: flagValue(args, "--token"),
      profile: profileRaw ? ProfileSchema.parse(profileRaw) : undefined,
      configPath: flagValue(args, "--config"),
    };
  }

  if (cmd === "say") {
    const text = positionalAfter(args, "say");
    if (!text) throw new Error('用法: melobox-cli say "文本" [--control-port 18787]');
    return {
      name: "say",
      text,
      controlPort: optionalPort(flagValue(args, "--control-port")) ?? 18787,
    };
  }

  if (cmd === "utterance") {
    const text = positionalAfter(args, "utterance");
    if (!text) throw new Error('用法: melobox-cli utterance "文本" [--control-port 18787]');
    return {
      name: "utterance",
      text,
      controlPort: optionalPort(flagValue(args, "--control-port")) ?? 18787,
    };
  }

  if (cmd === "jobs") {
    return parseJobsCommand(args);
  }

  throw new Error(`未知命令: ${cmd}`);
}

function parseJobsCommand(args: string[]): Extract<CliCommand, { name: "jobs" }> {
  const actionRaw = args[1];
  const actions: JobsAction[] = [
    "list",
    "get",
    "create",
    "run",
    "enable",
    "disable",
    "cancel",
    "delete",
    "patch",
  ];
  if (!actionRaw || !actions.includes(actionRaw as JobsAction)) {
    throw new Error(
      "用法: melobox-cli jobs list|get|create|run|enable|disable|cancel|delete|patch ...",
    );
  }
  const action = actionRaw as JobsAction;
  const hub = flagValue(args, "--hub") ?? "http://127.0.0.1:8787";
  const id =
    flagValue(args, "--id") ??
    (action !== "list" && action !== "create" ? positionalAfter(args, action) : undefined);

  const typeRaw = flagValue(args, "--type");
  const type =
    typeRaw === "reminder" || typeRaw === "agent_run" ? typeRaw : undefined;

  const scheduleKindRaw = flagValue(args, "--schedule");
  const scheduleKind =
    scheduleKindRaw === "once" ||
    scheduleKindRaw === "daily" ||
    scheduleKindRaw === "weekdays" ||
    scheduleKindRaw === "cron"
      ? scheduleKindRaw
      : undefined;

  return {
    name: "jobs",
    action,
    hub,
    token: flagValue(args, "--token"),
    id,
    type,
    title: flagValue(args, "--title"),
    text: flagValue(args, "--text") ?? flagValue(args, "--message"),
    cron: flagValue(args, "--cron"),
    onceAt: flagValue(args, "--at"),
    delaySec: optionalInt(flagValue(args, "--delay")),
    hour: optionalInt(flagValue(args, "--hour")),
    minute: optionalInt(flagValue(args, "--minute")),
    scheduleKind,
    sessionId: flagValue(args, "--session"),
    targets: flagValue(args, "--targets"),
    enabled: optionalBool(flagValue(args, "--enabled")),
    maxRetries: optionalInt(flagValue(args, "--retries")),
    retryIntervalSec: optionalInt(flagValue(args, "--retry-interval")),
    deleteOnSuccess: hasFlag(args, "--delete-on-success")
      ? true
      : optionalBool(flagValue(args, "--delete-on-success")),
    linkContext: hasFlag(args, "--link-context")
      ? true
      : optionalBool(flagValue(args, "--link-context")),
  };
}

export function printHelp(): void {
  console.log(`melobox-cli — MeloBox 听筒

用法:
  melobox-cli daemon --profile desktop|nas [--hub URL] [--token TOKEN]
                     [--control-port 18787] [--config path.json]
  melobox-cli doctor [--control-port 18787] [--hub URL] [--token TOKEN]
                     [--profile desktop|nas] [--config path.json]
  melobox-cli say "测试 TTS" [--control-port 18787]
  melobox-cli utterance "明天早上闹钟" [--control-port 18787]
  melobox-cli jobs list|get|create|run|enable|disable|cancel|delete|patch
                     [--hub URL] [--token TOKEN] ...

jobs 示例:
  melobox-cli jobs list --hub http://127.0.0.1:8787
  melobox-cli jobs create --type reminder --title 开会 --text 该开会了 --cron "0 9 * * 1-5"
  melobox-cli jobs create --type reminder --title 闹钟 --delay 30 --delete-on-success
  melobox-cli jobs run <id>
  melobox-cli jobs enable|disable|cancel|delete <id>
  melobox-cli jobs patch <id> --title 新标题 --enabled true

说明:
  daemon     常驻：控制口 + 唤醒循环 + 文本入站 Hub + 心跳拉 reminder
  doctor     体检本机控制口、中枢 /api/doctor；带 --config 时探测语音二进制
  say        经控制口测 TTS
  utterance  跳过采音，直接把文本送入中枢
  jobs       经 Hub API 管理定时任务
`);
}

function flagValue(args: string[], name: string): string | undefined {
  const idx = args.indexOf(name);
  if (idx < 0) return undefined;
  return args[idx + 1];
}

function hasFlag(args: string[], name: string): boolean {
  const idx = args.indexOf(name);
  if (idx < 0) return false;
  const next = args[idx + 1];
  return !next || next.startsWith("--");
}

function optionalPort(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`无效端口: ${raw}`);
  return n;
}

function optionalInt(raw: string | undefined): number | undefined {
  if (raw === undefined) return undefined;
  const n = Number(raw);
  if (!Number.isInteger(n)) throw new Error(`无效整数: ${raw}`);
  return n;
}

function optionalBool(raw: string | undefined): boolean | undefined {
  if (raw === undefined) return undefined;
  if (raw === "true" || raw === "1") return true;
  if (raw === "false" || raw === "0") return false;
  throw new Error(`无效布尔: ${raw}`);
}

function requireProfile(raw: string | undefined): Profile {
  if (!raw) throw new Error("daemon 必须指定 --profile desktop|nas");
  return ProfileSchema.parse(raw);
}

function positionalAfter(args: string[], command: string): string | undefined {
  const idx = args.indexOf(command);
  if (idx < 0) return undefined;
  for (let i = idx + 1; i < args.length; i += 1) {
    const part = args[i];
    if (!part || part.startsWith("--")) continue;
    // 跳过 flag 的值
    if (i > 0 && args[i - 1]?.startsWith("--")) continue;
    return part;
  }
  return undefined;
}
