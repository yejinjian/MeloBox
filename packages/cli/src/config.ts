import { readFileSync } from "node:fs";
import { z } from "zod";

export const ProfileSchema = z.enum(["desktop", "nas"]);
export type Profile = z.infer<typeof ProfileSchema>;

const FileConfigSchema = z
  .object({
    hub: z.string().url().optional(),
    token: z.string().optional(),
    clientId: z.string().min(1).optional(),
    controlPort: z.number().int().positive().optional(),
    voice: z
      .object({
        wake: z
          .object({
            engine: z.string().default("stub"),
            keyword: z.string().default("你好小盒"),
            /** 非 stub 时外部唤醒二进制或脚本 */
            command: z.string().optional(),
            args: z.array(z.string()).optional(),
          })
          .optional(),
        asr: z
          .object({
            backend: z.enum(["stub", "faster_whisper", "cloud"]).default("stub"),
            command: z.string().optional(),
            model: z.string().optional(),
            language: z.string().optional(),
            extraArgs: z.array(z.string()).optional(),
          })
          .optional(),
        tts: z
          .object({
            backend: z.enum(["stub", "piper", "cloud"]).default("stub"),
            enabled: z.boolean().optional(),
            command: z.string().optional(),
            model: z.string().optional(),
            /** 空字符串 = 只写 wav；默认桌面尝试 afplay、其余 aplay */
            playCommand: z.string().optional(),
          })
          .optional(),
        /** 非 stub 引擎缺二进制时是否回退 stub（默认 false：明确失败） */
        fallbackToStub: z.boolean().optional(),
      })
      .optional(),
  })
  .default({});

export type FileConfig = z.infer<typeof FileConfigSchema>;

export interface CliConfig {
  profile: Profile;
  hubUrl: string;
  token?: string;
  clientId: string;
  controlPort: number;
  wakeEngine: string;
  wakeKeyword: string;
  wakeCommand?: string;
  wakeArgs: string[];
  asrBackend: "stub" | "faster_whisper" | "cloud";
  asrCommand?: string;
  asrModel?: string;
  asrLanguage?: string;
  asrExtraArgs: string[];
  ttsBackend: "stub" | "piper" | "cloud";
  ttsCommand?: string;
  ttsModel?: string;
  ttsPlayCommand?: string;
  ttsEnabled: boolean;
  fallbackToStub: boolean;
  configPath?: string;
}

/** profile 默认：桌面默认可关播报，NAS 默认开 TTS。 */
function profileDefaults(profile: Profile): Pick<CliConfig, "ttsEnabled" | "controlPort"> {
  if (profile === "nas") {
    return { ttsEnabled: true, controlPort: 18787 };
  }
  return { ttsEnabled: false, controlPort: 18787 };
}

export function loadFileConfig(path: string | undefined): FileConfig {
  if (!path) return FileConfigSchema.parse({});
  const raw = JSON.parse(readFileSync(path, "utf8")) as unknown;
  return FileConfigSchema.parse(raw);
}

export function resolveCliConfig(input: {
  profile: Profile;
  hub?: string;
  token?: string;
  controlPort?: number;
  configPath?: string;
}): CliConfig {
  const file = loadFileConfig(input.configPath);
  const defaults = profileDefaults(input.profile);
  const ttsEnabled = file.voice?.tts?.enabled ?? defaults.ttsEnabled;

  return {
    profile: input.profile,
    hubUrl: (input.hub ?? file.hub ?? "http://127.0.0.1:8787").replace(/\/$/, ""),
    token: input.token ?? file.token,
    clientId: file.clientId ?? `cli-${input.profile}`,
    controlPort: input.controlPort ?? file.controlPort ?? defaults.controlPort,
    wakeEngine: file.voice?.wake?.engine ?? "stub",
    wakeKeyword: file.voice?.wake?.keyword ?? "你好小盒",
    wakeCommand: file.voice?.wake?.command,
    wakeArgs: file.voice?.wake?.args ?? [],
    asrBackend: file.voice?.asr?.backend ?? "stub",
    asrCommand: file.voice?.asr?.command,
    asrModel: file.voice?.asr?.model,
    asrLanguage: file.voice?.asr?.language ?? "zh",
    asrExtraArgs: file.voice?.asr?.extraArgs ?? [],
    ttsBackend: file.voice?.tts?.backend ?? "stub",
    ttsCommand: file.voice?.tts?.command ?? "piper",
    ttsModel: file.voice?.tts?.model,
    ttsPlayCommand: file.voice?.tts?.playCommand,
    ttsEnabled,
    fallbackToStub: file.voice?.fallbackToStub ?? false,
    configPath: input.configPath,
  };
}
