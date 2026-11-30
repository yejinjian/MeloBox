import type { CliConfig } from "../config.js";
import { createFasterWhisperAsrEngine } from "./fasterWhisperAsr.js";
import { createPiperTtsEngine } from "./piperTts.js";
import { createProcessWakeEngine } from "./processWake.js";
import { resolveExecutable } from "./runCommand.js";
import { createStubAsrEngine } from "./stubAsr.js";
import { createStubTtsEngine } from "./stubTts.js";
import { createStubWakeEngine } from "./stubWake.js";
import type { AsrEngine, TtsEngine, VoicePipeline, WakeEngine } from "./types.js";

export type ControllableWake = WakeEngine & { injectWake: () => void };
export type ControllableAsr = AsrEngine & { injectTranscript?: (text: string) => void };
export type ControllableTts = TtsEngine & {
  lastSpoken?: string | null;
  lastWavPath?: string | null;
};

export interface ControllableVoicePipeline extends VoicePipeline {
  wake: ControllableWake;
  asr: ControllableAsr;
  tts: ControllableTts;
}

/** @deprecated 兼容旧测试命名 */
export type StubVoicePipeline = ControllableVoicePipeline;

function defaultPlayCommand(profile: CliConfig["profile"], configured?: string): string {
  if (configured !== undefined) return configured;
  if (profile === "desktop" && process.platform === "darwin") return "afplay";
  if (profile === "nas") return "aplay";
  return "";
}

function warnFallback(kind: string, detail: string): void {
  console.warn(`[voice] ${kind} ${detail}，回退 stub（voice.fallbackToStub=true）`);
}

function createWake(config: CliConfig): ControllableWake {
  if (config.wakeEngine === "stub") {
    return createStubWakeEngine();
  }

  const command = config.wakeCommand?.trim();
  if (!command) {
    const msg = `wake engine=${config.wakeEngine} 需要 voice.wake.command`;
    if (config.fallbackToStub) {
      warnFallback("wake", msg);
      return createStubWakeEngine();
    }
    throw new Error(msg);
  }

  if (!resolveExecutable(command)) {
    const msg = `可执行文件不可用: ${command}`;
    if (config.fallbackToStub) {
      warnFallback("wake", msg);
      return createStubWakeEngine();
    }
    throw new Error(`唤醒引擎启动失败：${msg}`);
  }

  return createProcessWakeEngine({
    name: config.wakeEngine,
    command,
    args: config.wakeArgs,
    keyword: config.wakeKeyword,
  });
}

function createAsr(config: CliConfig): ControllableAsr {
  if (config.asrBackend === "stub") {
    return createStubAsrEngine();
  }
  if (config.asrBackend === "cloud") {
    const msg = "ASR backend=cloud 属 P1，尚未接入";
    if (config.fallbackToStub) {
      warnFallback("ASR", msg);
      return createStubAsrEngine();
    }
    throw new Error(msg);
  }

  const command = config.asrCommand?.trim();
  if (!command) {
    const msg = "faster_whisper 需要 voice.asr.command";
    if (config.fallbackToStub) {
      warnFallback("ASR", msg);
      return createStubAsrEngine();
    }
    throw new Error(msg);
  }

  if (!resolveExecutable(command)) {
    const msg = `可执行文件不可用: ${command}`;
    if (config.fallbackToStub) {
      warnFallback("ASR", msg);
      return createStubAsrEngine();
    }
    throw new Error(`ASR 启动失败：${msg}`);
  }

  return createFasterWhisperAsrEngine({
    command,
    model: config.asrModel,
    language: config.asrLanguage,
    extraArgs: config.asrExtraArgs,
  });
}

function createTts(config: CliConfig): ControllableTts {
  if (config.ttsBackend === "stub") {
    return createStubTtsEngine();
  }
  if (config.ttsBackend === "cloud") {
    const msg = "TTS backend=cloud 属 P1，尚未接入";
    if (config.fallbackToStub) {
      warnFallback("TTS", msg);
      return createStubTtsEngine();
    }
    throw new Error(msg);
  }

  const command = config.ttsCommand?.trim() || "piper";
  if (!resolveExecutable(command)) {
    const msg = `可执行文件不可用: ${command}`;
    if (config.fallbackToStub) {
      warnFallback("TTS", msg);
      return createStubTtsEngine();
    }
    throw new Error(`Piper 启动失败：${msg}`);
  }

  if (!config.ttsModel?.trim()) {
    const msg = "piper 需要 voice.tts.model";
    if (config.fallbackToStub) {
      warnFallback("TTS", msg);
      return createStubTtsEngine();
    }
    throw new Error(msg);
  }

  return createPiperTtsEngine({
    command,
    model: config.ttsModel,
    playCommand: defaultPlayCommand(config.profile, config.ttsPlayCommand),
  });
}

export function createVoicePipeline(config: CliConfig): ControllableVoicePipeline {
  return {
    wake: createWake(config),
    asr: createAsr(config),
    tts: createTts(config),
  };
}

/** doctor / 测试：不抛错，只报告各后端是否可解析。 */
export function probeVoiceBinaries(config: CliConfig): {
  wake: { engine: string; ok: boolean; detail: string };
  asr: { backend: string; ok: boolean; detail: string };
  tts: { backend: string; ok: boolean; detail: string };
} {
  const wakeCmd = config.wakeCommand?.trim();
  const asrCmd = config.asrCommand?.trim();
  const ttsCmd = (config.ttsCommand ?? "piper").trim();

  return {
    wake: {
      engine: config.wakeEngine,
      ok:
        config.wakeEngine === "stub" ||
        Boolean(wakeCmd && resolveExecutable(wakeCmd)),
      detail:
        config.wakeEngine === "stub"
          ? "stub"
          : wakeCmd
            ? resolveExecutable(wakeCmd)
              ? wakeCmd
              : `missing: ${wakeCmd}`
            : "missing voice.wake.command",
    },
    asr: {
      backend: config.asrBackend,
      ok:
        config.asrBackend === "stub" ||
        Boolean(asrCmd && resolveExecutable(asrCmd)),
      detail:
        config.asrBackend === "stub"
          ? "stub"
          : asrCmd
            ? resolveExecutable(asrCmd)
              ? asrCmd
              : `missing: ${asrCmd}`
            : "missing voice.asr.command",
    },
    tts: {
      backend: config.ttsBackend,
      ok:
        config.ttsBackend === "stub" ||
        Boolean(
          resolveExecutable(ttsCmd) && config.ttsModel?.trim(),
        ),
      detail:
        config.ttsBackend === "stub"
          ? "stub"
          : !resolveExecutable(ttsCmd)
            ? `missing: ${ttsCmd}`
            : !config.ttsModel?.trim()
              ? "missing voice.tts.model"
              : ttsCmd,
    },
  };
}
