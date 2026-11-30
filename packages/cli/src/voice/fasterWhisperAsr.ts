import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { resolveExecutable, runCommand } from "./runCommand.js";
import type { AsrEngine } from "./types.js";

export interface FasterWhisperAsrOptions {
  command: string;
  model?: string;
  language?: string;
  /** 额外 argv，插在固定参数前 */
  extraArgs?: string[];
}

/**
 * 约定：`command --model M --language L --audio PATH`，stdout 为转写文本。
 * 可用壳脚本包装任意 faster-whisper / whisper.cpp CLI。
 */
export function createFasterWhisperAsrEngine(opts: FasterWhisperAsrOptions): AsrEngine {
  return {
    name: "faster_whisper",
    async transcribe(audio, signal) {
      const exe = resolveExecutable(opts.command);
      if (!exe) {
        throw new Error(
          `ASR 可执行文件不可用: ${opts.command}（请配置 voice.asr.command）`,
        );
      }

      const dir = mkdtempSync(path.join(tmpdir(), "melobox-asr-"));
      const audioPath = path.join(dir, "utterance.bin");
      writeFileSync(audioPath, audio);

      const args = [
        ...(opts.extraArgs ?? []),
        ...(opts.model ? ["--model", opts.model] : []),
        ...(opts.language ? ["--language", opts.language] : []),
        "--audio",
        audioPath,
      ];
      const result = await runCommand({ command: exe, args, signal });
      if (result.code !== 0) {
        throw new Error(
          `ASR 失败 (exit ${result.code}): ${result.stderr.trim() || result.stdout.trim()}`,
        );
      }
      return result.stdout.trim();
    },
  };
}
