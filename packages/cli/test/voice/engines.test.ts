import { chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { resolveCliConfig } from "../../src/config.js";
import {
  createVoicePipeline,
  probeVoiceBinaries,
} from "../../src/voice/createPipeline.js";
import { createFasterWhisperAsrEngine } from "../../src/voice/fasterWhisperAsr.js";
import { createPiperTtsEngine } from "../../src/voice/piperTts.js";

const tempDirs: string[] = [];

afterEach(() => {
  // 留给 OS 清 tmp；仅登记以便调试
  tempDirs.length = 0;
});

function writeFakeBin(name: string, body: string): string {
  const dir = mkdtempSync(path.join(tmpdir(), "melobox-voice-bin-"));
  tempDirs.push(dir);
  const file = path.join(dir, name);
  writeFileSync(file, `#!/usr/bin/env bash\n${body}\n`, "utf8");
  chmodSync(file, 0o755);
  return file;
}

describe("voice engines", () => {
  it("falls back to stub when fallbackToStub and binary missing", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "melobox-cfg-"));
    const cfgPath = path.join(dir, "cli.json");
    writeFileSync(
      cfgPath,
      JSON.stringify({
        voice: {
          fallbackToStub: true,
          asr: { backend: "faster_whisper", command: "/no/such/asr" },
          tts: { backend: "piper", command: "/no/such/piper", model: "/x.onnx" },
          wake: { engine: "openWakeWord", command: "/no/such/wake" },
        },
      }),
    );
    const config = resolveCliConfig({ profile: "desktop", configPath: cfgPath });
    const voice = createVoicePipeline(config);
    expect(voice.wake.name).toBe("stub");
    expect(voice.asr.name).toBe("stub");
    expect(voice.tts.name).toBe("stub");
  });

  it("throws without fallback when piper binary missing", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "melobox-cfg-"));
    const cfgPath = path.join(dir, "cli.json");
    writeFileSync(
      cfgPath,
      JSON.stringify({
        voice: {
          fallbackToStub: false,
          tts: { backend: "piper", command: "/no/such/piper", model: "/x.onnx" },
        },
      }),
    );
    const config = resolveCliConfig({ profile: "nas", configPath: cfgPath });
    expect(() => createVoicePipeline(config)).toThrow(/Piper 启动失败/);
  });

  it("piper writes wav without playCommand", async () => {
    const piper = writeFakeBin(
      "fake-piper",
      `out=""
while [[ $# -gt 0 ]]; do
  if [[ "$1" == "--output_file" ]]; then out="$2"; shift 2; continue; fi
  shift
done
# minimal RIFF header + payload
printf 'RIFF....WAVEfmt ' > "$out"
cat > /dev/null
`,
    );
    const engine = createPiperTtsEngine({
      command: piper,
      model: "/fake.onnx",
      playCommand: "",
    });
    await engine.speak("你好");
    expect(engine.lastSpoken).toBe("你好");
    expect(engine.lastWavPath).toMatch(/out\.wav$/);
  });

  it("faster-whisper reads stdout transcript", async () => {
    const asr = writeFakeBin(
      "fake-asr",
      `echo "转写结果"`,
    );
    const engine = createFasterWhisperAsrEngine({ command: asr, model: "tiny" });
    const text = await engine.transcribe(new Uint8Array([1, 2, 3]));
    expect(text).toBe("转写结果");
  });

  it("probeVoiceBinaries reports missing commands", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "melobox-cfg-"));
    const cfgPath = path.join(dir, "cli.json");
    writeFileSync(
      cfgPath,
      JSON.stringify({
        voice: {
          asr: { backend: "faster_whisper", command: "/missing-asr" },
          tts: { backend: "piper", command: "/missing-piper", model: "/m.onnx" },
          wake: { engine: "openWakeWord", command: "/missing-wake" },
        },
      }),
    );
    const config = resolveCliConfig({ profile: "nas", configPath: cfgPath });
    const probe = probeVoiceBinaries(config);
    expect(probe.asr.ok).toBe(false);
    expect(probe.tts.ok).toBe(false);
    expect(probe.wake.ok).toBe(false);
  });
});
