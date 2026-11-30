import type { TtsEngine } from "./types.js";

export function createStubTtsEngine(opts?: {
  onSpeak?: (text: string) => void;
}): TtsEngine & { lastSpoken: string | null } {
  const engine = {
    name: "stub",
    lastSpoken: null as string | null,
    async speak(text: string) {
      engine.lastSpoken = text;
      opts?.onSpeak?.(text);
      console.log(`[tts:stub] ${text}`);
    },
  };
  return engine;
}
