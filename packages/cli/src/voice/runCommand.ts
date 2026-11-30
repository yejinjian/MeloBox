import { spawn } from "node:child_process";
import { accessSync, constants } from "node:fs";

/** 解析 PATH 或绝对路径；找不到则返回 null。 */
export function resolveExecutable(command: string): string | null {
  if (!command.trim()) return null;
  if (command.includes("/") || command.includes("\\")) {
    try {
      accessSync(command, constants.X_OK);
      return command;
    } catch {
      try {
        accessSync(command, constants.F_OK);
        return command;
      } catch {
        return null;
      }
    }
  }
  const pathEnv = process.env.PATH ?? "";
  for (const dir of pathEnv.split(":")) {
    if (!dir) continue;
    const candidate = `${dir.replace(/\/$/, "")}/${command}`;
    try {
      accessSync(candidate, constants.X_OK);
      return candidate;
    } catch {
      /* next */
    }
  }
  return null;
}

export async function runCommand(input: {
  command: string;
  args: string[];
  stdin?: string | Uint8Array;
  signal?: AbortSignal;
  cwd?: string;
}): Promise<{ code: number; stdout: string; stderr: string }> {
  if (input.signal?.aborted) {
    throw input.signal.reason ?? new Error("aborted");
  }

  return new Promise((resolve, reject) => {
    const child = spawn(input.command, input.args, {
      cwd: input.cwd,
      stdio: ["pipe", "pipe", "pipe"],
    });
    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];

    const onAbort = () => {
      child.kill("SIGTERM");
      reject(input.signal?.reason ?? new Error("aborted"));
    };
    input.signal?.addEventListener("abort", onAbort, { once: true });

    child.stdout?.on("data", (chunk: Buffer) => stdoutChunks.push(chunk));
    child.stderr?.on("data", (chunk: Buffer) => stderrChunks.push(chunk));
    child.on("error", (err) => {
      input.signal?.removeEventListener("abort", onAbort);
      reject(err);
    });
    child.on("close", (code) => {
      input.signal?.removeEventListener("abort", onAbort);
      resolve({
        code: code ?? 1,
        stdout: Buffer.concat(stdoutChunks).toString("utf8"),
        stderr: Buffer.concat(stderrChunks).toString("utf8"),
      });
    });

    if (input.stdin != null) {
      child.stdin?.end(input.stdin);
    } else {
      child.stdin?.end();
    }
  });
}
