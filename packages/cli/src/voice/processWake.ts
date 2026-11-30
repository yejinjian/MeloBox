import { spawn, type ChildProcess } from "node:child_process";
import { resolveExecutable } from "./runCommand.js";
import type { WakeEngine } from "./types.js";

export interface ProcessWakeOptions {
  /** 引擎显示名，如 openWakeWord */
  name?: string;
  command: string;
  args?: string[];
  keyword?: string;
}

/**
 * 外部唤醒进程：阻塞到子进程 exit 0，或控制口 injectWake。
 * 子进程 stderr 非空时记日志；非 0 退出视为未唤醒（上层 wakeLoop 会重试）。
 */
export function createProcessWakeEngine(
  opts: ProcessWakeOptions,
): WakeEngine & { injectWake: () => void } {
  const waiters: Array<() => void> = [];
  let child: ChildProcess | null = null;
  let stopped = false;
  let roundDone = false;

  function settleWaiters() {
    while (waiters.length) {
      waiters.shift()?.();
    }
  }

  return {
    name: opts.name?.trim() || "process",
    waitForWake(signal) {
      return new Promise<void>((resolve, reject) => {
        if (stopped || signal.aborted) {
          reject(signal.reason ?? new Error("aborted"));
          return;
        }

        const exe = resolveExecutable(opts.command);
        if (!exe) {
          reject(
            new Error(
              `唤醒可执行文件不可用: ${opts.command}（请配置 voice.wake.command）`,
            ),
          );
          return;
        }

        roundDone = false;

        const onAbort = () => {
          finish(() => reject(signal.reason ?? new Error("aborted")));
        };

        const settle = () => {
          finish(() => resolve());
        };

        const finish = (fn: () => void) => {
          if (roundDone) return;
          roundDone = true;
          signal.removeEventListener("abort", onAbort);
          const idx = waiters.indexOf(settle);
          if (idx >= 0) waiters.splice(idx, 1);
          const proc = child;
          child = null;
          proc?.kill("SIGTERM");
          fn();
        };

        waiters.push(settle);
        signal.addEventListener("abort", onAbort, { once: true });

        const args = [...(opts.args ?? [])];
        if (opts.keyword && !args.includes(opts.keyword)) {
          args.push("--keyword", opts.keyword);
        }

        child = spawn(exe, args, { stdio: ["ignore", "pipe", "pipe"] });
        child.stderr?.on("data", (chunk: Buffer) => {
          const line = chunk.toString("utf8").trim();
          if (line) console.log(`[wake:${opts.name ?? "process"}] ${line}`);
        });
        child.on("error", (err) => {
          finish(() => reject(err));
        });
        child.on("close", (code) => {
          if (roundDone) return;
          if (code === 0) {
            settle();
            return;
          }
          finish(() => reject(new Error(`唤醒进程退出码 ${code ?? "null"}`)));
        });
      });
    },
    injectWake() {
      settleWaiters();
    },
    stop() {
      stopped = true;
      settleWaiters();
      child?.kill("SIGTERM");
      child = null;
    },
  };
}
