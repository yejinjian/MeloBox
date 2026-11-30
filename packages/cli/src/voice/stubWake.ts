import type { WakeEngine } from "./types.js";

/**
 * M1 无真实唤醒引擎：靠控制口 /wake 或 injectWake() 推进循环。
 * 日后 openWakeWord 实现同一接口即可替换。
 */
export function createStubWakeEngine(): WakeEngine & { injectWake: () => void } {
  const waiters: Array<() => void> = [];

  return {
    name: "stub",
    waitForWake(signal) {
      return new Promise<void>((resolve, reject) => {
        if (signal.aborted) {
          reject(signal.reason ?? new Error("aborted"));
          return;
        }
        const onAbort = () => {
          cleanup();
          reject(signal.reason ?? new Error("aborted"));
        };
        const settle = () => {
          cleanup();
          resolve();
        };
        const cleanup = () => {
          signal.removeEventListener("abort", onAbort);
          const idx = waiters.indexOf(settle);
          if (idx >= 0) waiters.splice(idx, 1);
        };
        waiters.push(settle);
        signal.addEventListener("abort", onAbort, { once: true });
      });
    },
    injectWake() {
      const next = waiters.shift();
      next?.();
    },
    stop() {
      while (waiters.length) {
        waiters.shift()?.();
      }
    },
  };
}
