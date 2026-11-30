import { spawn } from "node:child_process";
import { assertSafeShellCommand } from "./commandGuard.js";
import type { ToolDefinition } from "./types.js";

const DEFAULT_TIMEOUT_MS = 15_000;

export function createShellTools(workspaceDir: string): ToolDefinition[] {
  return [
    {
      name: "shell_exec",
      description:
        "在工作区目录执行一条 shell 命令（只读探测、列目录等）。危险命令会被拒绝。",
      parameters: {
        type: "object",
        properties: {
          command: { type: "string", description: "要执行的命令" },
          timeoutMs: { type: "number", description: "超时毫秒，默认 15000，最大 60000" },
        },
        required: ["command"],
        additionalProperties: false,
      },
      async execute(args) {
        try {
          if (typeof args.command !== "string") {
            return JSON.stringify({ error: "缺少 command" });
          }
          const command = assertSafeShellCommand(args.command);
          const timeoutRaw = Number(args.timeoutMs ?? DEFAULT_TIMEOUT_MS);
          const timeoutMs = Number.isFinite(timeoutRaw)
            ? Math.min(Math.max(1_000, timeoutRaw), 60_000)
            : DEFAULT_TIMEOUT_MS;

          const result = await runShell(command, workspaceDir, timeoutMs);
          return JSON.stringify(result);
        } catch (err) {
          return JSON.stringify({
            error: err instanceof Error ? err.message : String(err),
          });
        }
      },
    },
  ];
}

function runShell(
  command: string,
  cwd: string,
  timeoutMs: number,
): Promise<{ code: number | null; stdout: string; stderr: string; timedOut?: boolean }> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, {
      cwd,
      shell: true,
      env: { ...process.env, PATH: process.env.PATH },
      stdio: ["ignore", "pipe", "pipe"],
    });
    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill("SIGTERM");
      resolve({
        code: null,
        stdout: Buffer.concat(stdoutChunks).toString("utf8").slice(0, 8_000),
        stderr: Buffer.concat(stderrChunks).toString("utf8").slice(0, 4_000),
        timedOut: true,
      });
    }, timeoutMs);

    child.stdout?.on("data", (c: Buffer) => stdoutChunks.push(c));
    child.stderr?.on("data", (c: Buffer) => stderrChunks.push(c));
    child.on("error", (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        code,
        stdout: Buffer.concat(stdoutChunks).toString("utf8").slice(0, 8_000),
        stderr: Buffer.concat(stderrChunks).toString("utf8").slice(0, 4_000),
      });
    });
  });
}
