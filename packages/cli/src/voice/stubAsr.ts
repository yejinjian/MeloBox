import type { AsrEngine } from "./types.js";

/**
 * M1 stub ASR：返回预先注入的文本；无注入则返回空串（跳过本轮）。
 * 真实路径将换成 faster-whisper worker：`transcribe(audio) -> text`。
 */
export function createStubAsrEngine(): AsrEngine & { injectTranscript: (text: string) => void } {
  let pending = "";

  return {
    name: "stub",
    async transcribe(_audio) {
      const text = pending.trim();
      pending = "";
      return text;
    },
    injectTranscript(text: string) {
      pending = text;
    },
  };
}
