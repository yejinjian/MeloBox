import type { CliConfig } from "../config.js";
import { createControlClient } from "../control/client.js";
import { createHubClient } from "../hub/client.js";
import { probeVoiceBinaries } from "../voice/createPipeline.js";

export interface DoctorResult {
  ok: boolean;
  checkedAt: string;
  control?: Record<string, unknown>;
  hub?: Record<string, unknown>;
  voice?: ReturnType<typeof probeVoiceBinaries>;
  errors: string[];
}

/** 先打本机控制口；若带 hubUrl 再打中枢 /api/doctor；可选探测本地语音二进制。 */
export async function runCliDoctor(opts: {
  controlPort: number;
  hubUrl?: string;
  token?: string;
  config?: CliConfig;
}): Promise<DoctorResult> {
  const errors: string[] = [];
  let control: Record<string, unknown> | undefined;
  let hub: Record<string, unknown> | undefined;
  const voice = opts.config ? probeVoiceBinaries(opts.config) : undefined;

  try {
    control = await createControlClient(opts.controlPort).status();
    if (!control.ok) errors.push("控制口 status.ok=false");
  } catch (err) {
    errors.push(
      `控制口不可达 :${opts.controlPort} — ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  const hubUrl =
    opts.hubUrl ||
    (typeof control?.hubUrl === "string" ? control.hubUrl : undefined);

  if (hubUrl) {
    try {
      const client = createHubClient({ hubUrl, token: opts.token });
      const health = await client.health();
      const doctorRes = await fetch(`${hubUrl.replace(/\/$/, "")}/api/doctor`, {
        headers: opts.token ? { authorization: `Bearer ${opts.token}` } : undefined,
      });
      hub = doctorRes.ok
        ? ((await doctorRes.json()) as Record<string, unknown>)
        : { ok: false, health };
      if (hub.ok === false) errors.push("中枢 doctor 未全部通过");
    } catch (err) {
      errors.push(`中枢不可达 — ${err instanceof Error ? err.message : String(err)}`);
    }
  } else {
    errors.push("无 hubUrl（daemon 未运行且未传 --hub）");
  }

  if (voice) {
    if (!voice.wake.ok) errors.push(`语音 wake：${voice.wake.detail}`);
    if (!voice.asr.ok) errors.push(`语音 ASR：${voice.asr.detail}`);
    if (!voice.tts.ok) errors.push(`语音 TTS：${voice.tts.detail}`);
  }

  return {
    ok: errors.length === 0,
    checkedAt: new Date().toISOString(),
    control,
    hub,
    voice,
    errors,
  };
}
