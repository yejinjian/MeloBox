import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { resolveExecutable, runCommand } from "./runCommand.js";
import type { TtsEngine } from "./types.js";

export interface PiperTtsOptions {
  command: string;
  model: string;
  /** 合成后播放命令；空字符串表示只写 wav（CI/无声卡） */
  playCommand?: string;
}

export function createPiperTtsEngine(
  opts: PiperTtsOptions,
): TtsEngine & { lastSpoken: string | null; lastWavPath: string | null } {
  const engine = {
    name: "piper",
    lastSpoken: null as string | null,
    lastWavPath: null as string | null,
    async speak(text: string, signal?: AbortSignal) {
      const exe = resolveExecutable(opts.command);
      if (!exe) {
        throw new Error(
          `Piper 可执行文件不可用: ${opts.command}（请安装 piper 或改 voice.tts.command）`,
        );
      }
      if (!opts.model.trim()) {
        throw new Error("Piper 缺少 voice.tts.model（.onnx 模型路径）");
      }

      const dir = mkdtempSync(path.join(tmpdir(), "melobox-piper-"));
      const wavPath = path.join(dir, "out.wav");
      const result = await runCommand({
        command: exe,
        args: ["--model", opts.model, "--output_file", wavPath],
        stdin: text,
        signal,
      });
      if (result.code !== 0) {
        throw new Error(
          `Piper 合成失败 (exit ${result.code}): ${result.stderr.trim() || result.stdout.trim()}`,
        );
      }

      engine.lastSpoken = text;
      engine.lastWavPath = wavPath;

      const play = opts.playCommand?.trim();
      if (play) {
        const playExe = resolveExecutable(play);
        if (!playExe) {
          throw new Error(`播放命令不可用: ${play}`);
        }
        const played = await runCommand({
          command: playExe,
          args: [wavPath],
          signal,
        });
        if (played.code !== 0) {
          throw new Error(
            `播放失败 (exit ${played.code}): ${played.stderr.trim() || played.stdout.trim()}`,
          );
        }
      } else {
        // 无声卡验收：留下可检查的 wav 路径日志
        writeFileSync(path.join(dir, "spoken.txt"), text, "utf8");
        console.log(`[tts:piper] wrote ${wavPath}`);
      }
    },
  };
  return engine;
}
