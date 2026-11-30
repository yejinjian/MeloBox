export interface WakeEngine {
  readonly name: string;
  /** 阻塞直到检测到唤醒；abort 时抛出。 */
  waitForWake(signal: AbortSignal): Promise<void>;
  stop(): void;
}

export interface AsrEngine {
  readonly name: string;
  /** M1 stub 可忽略 audio，返回注入文本或占位。 */
  transcribe(audio: Uint8Array, signal?: AbortSignal): Promise<string>;
}

export interface TtsEngine {
  readonly name: string;
  speak(text: string, signal?: AbortSignal): Promise<void>;
}

export interface VoicePipeline {
  wake: WakeEngine;
  asr: AsrEngine;
  tts: TtsEngine;
}
