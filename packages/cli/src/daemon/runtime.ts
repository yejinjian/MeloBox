import type { CliConfig } from "../config.js";
import { resolveCliConfig } from "../config.js";
import { startControlServer } from "../control/server.js";
import { createHubClient, type HubClient } from "../hub/client.js";
import {
  createVoicePipeline,
  type ControllableVoicePipeline,
} from "../voice/createPipeline.js";

export interface DaemonRuntime {
  start: () => Promise<void>;
  stop: () => Promise<void>;
}

export function createDaemonRuntime(initial: CliConfig): DaemonRuntime {
  let config = initial;
  let hub = createHubClient({
    hubUrl: config.hubUrl,
    token: config.token,
    clientId: config.clientId,
  });
  let voice = createVoicePipeline(config);
  let sessionId: string | null = null;
  let lastAgentId: string | null = null;
  let hubOk = false;
  let lastError: string | null = null;
  let running = false;
  const abort = new AbortController();
  let control: { close: () => Promise<void> } | null = null;
  /** 串行化入站，避免控制口与唤醒循环并发打乱会话。 */
  let turnChain: Promise<unknown> = Promise.resolve();
  /** 串行化 TTS 投递，避免与对话播报抢麦。 */
  let deliveryChain: Promise<unknown> = Promise.resolve();

  async function refreshHubHealth(): Promise<void> {
    try {
      await hub.health();
      hubOk = true;
      lastError = null;
    } catch (err) {
      hubOk = false;
      lastError = err instanceof Error ? err.message : "Hub 不可达";
    }
  }

  async function runUtterance(text: string): Promise<string> {
    const trimmed = text.trim();
    if (!trimmed) return "";

    console.log(`[daemon] inbound: ${trimmed}`);
    // 走 Hub Router → 后台接会话；不维护本地「固定会话」，由中枢按 Agent resume
    const { reply, meta } = await hub.inbound(trimmed, () => undefined);
    if (meta) {
      sessionId = meta.sessionId;
      lastAgentId = meta.agentId;
      console.log(
        `[daemon] routed agent=${meta.agentId} reason=${meta.route.reason} session=${meta.sessionId}`,
      );
    }
    console.log(`[daemon] reply: ${reply}`);

    if (config.ttsEnabled && reply) {
      await voice.tts.speak(reply, abort.signal);
    }
    return reply;
  }

  function enqueueTurn<T>(fn: () => Promise<T>): Promise<T> {
    const next = turnChain.then(fn, fn);
    turnChain = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  function enqueueDelivery<T>(fn: () => Promise<T>): Promise<T> {
    const next = deliveryChain.then(fn, fn);
    deliveryChain = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  async function handleDelivery(text: string, id: string): Promise<void> {
    console.log(`[daemon] reminder delivery: ${text}`);
    if (config.ttsEnabled) {
      await voice.tts.speak(text, abort.signal);
    }
    await hub.ackDelivery(id);
  }

  async function eventsLoop(): Promise<void> {
    while (running && !abort.signal.aborted) {
      try {
        await hub.consumeDeliveryEvents({
          ttsEnabled: config.ttsEnabled,
          profile: config.profile,
          signal: abort.signal,
          onPing: () => {
            hubOk = true;
            lastError = null;
          },
          onDelivery: (delivery) =>
            enqueueDelivery(() => handleDelivery(delivery.text, delivery.id)),
        });
        if (!running || abort.signal.aborted) break;
        hubOk = false;
        lastError = "events 连接断开，重连中";
        await delay(1_500);
      } catch (err) {
        if (abort.signal.aborted) break;
        hubOk = false;
        lastError = err instanceof Error ? err.message : "events 失败";
        console.error("[daemon]", lastError);
        await delay(2_000);
      }
    }
  }

  async function wakeLoop(): Promise<void> {
    while (running && !abort.signal.aborted) {
      try {
        await voice.wake.waitForWake(abort.signal);
        if (!running) break;

        // M1：无真实录音；ASR stub 读控制口预先 inject 的文本
        const text = await voice.asr.transcribe(new Uint8Array(), abort.signal);
        if (!text) {
          console.log("[daemon] 唤醒后无转写文本，跳过（可用 /utterance 直接入站）");
          continue;
        }
        await enqueueTurn(() => runUtterance(text));
      } catch (err) {
        if (abort.signal.aborted) break;
        lastError = err instanceof Error ? err.message : "wake loop error";
        console.error("[daemon]", lastError);
        await delay(500);
      }
    }
  }

  const runtime: DaemonRuntime = {
    async start() {
      if (running) return;
      running = true;

      await refreshHubHealth();

      control = startControlServer({
        config,
        handlers: {
          getStatus: async () => {
            await refreshHubHealth();
            return {
              ok: true,
              profile: config.profile,
              clientId: config.clientId,
              hubUrl: config.hubUrl,
              hubOk,
              ttsEnabled: config.ttsEnabled,
              wakeEngine: voice.wake.name,
              asr: voice.asr.name,
              tts: voice.tts.name,
              sessionId,
              lastAgentId,
              lastError,
              wakeKeyword: config.wakeKeyword,
            };
          },
          reload: async () => {
            config = resolveCliConfig({
              profile: config.profile,
              hub: config.hubUrl,
              token: config.token,
              controlPort: config.controlPort,
              configPath: config.configPath,
            });
            hub = createHubClient({
              hubUrl: config.hubUrl,
              token: config.token,
              clientId: config.clientId,
            });
            voice = createVoicePipeline(config);
            await refreshHubHealth();
            console.log("[daemon] config reloaded");
          },
          say: async (text) => {
            await voice.tts.speak(text, abort.signal);
          },
          utterance: (text) => enqueueTurn(async () => ({ reply: await runUtterance(text) })),
          wake: () => {
            voice.wake.injectWake();
          },
          shutdown: () => {
            void runtime.stop();
          },
        },
      });

      console.log(
        `[daemon] profile=${config.profile} hub=${config.hubUrl} tts=${config.ttsEnabled}`,
      );
      void eventsLoop();
      void wakeLoop();
    },

    async stop() {
      if (!running) return;
      running = false;
      abort.abort();
      voice.wake.stop();
      if (control) {
        await control.close().catch(() => undefined);
        control = null;
      }
      console.log("[daemon] stopped");
    },
  };

  return runtime;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** 供测试：不绑端口，直接跑一轮入站。 */
export async function runOneShotUtterance(
  config: CliConfig,
  text: string,
  deps?: { hub?: HubClient; voice?: ControllableVoicePipeline },
): Promise<string> {
  const hub =
    deps?.hub ??
    createHubClient({
      hubUrl: config.hubUrl,
      token: config.token,
      clientId: config.clientId,
    });
  const voice = deps?.voice ?? createVoicePipeline(config);
  const { reply } = await hub.inbound(text, () => undefined);
  if (config.ttsEnabled && reply) {
    await voice.tts.speak(reply);
  }
  return reply;
}
