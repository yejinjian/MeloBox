import { describe, expect, it, vi } from "vitest";
import { resolveCliConfig } from "../../src/config.js";
import { runOneShotUtterance } from "../../src/daemon/runtime.js";
import type { HubClient } from "../../src/hub/client.js";
import { createVoicePipeline } from "../../src/voice/createPipeline.js";

describe("runOneShotUtterance", () => {
  it("sends text via inbound and speaks when TTS enabled", async () => {
    const hub: HubClient = {
      health: vi.fn(),
      createSession: vi.fn(),
      streamMessage: vi.fn(),
      consumeDeliveryEvents: vi.fn(),
      ackDelivery: vi.fn(),
      inbound: vi.fn(async (_content, onToken) => {
        onToken("回");
        onToken("复");
        return {
          reply: "回复",
          meta: {
            sessionId: "s1",
            agentId: "family-helper",
            route: { agentId: "family-helper", reason: "default" },
            background: true as const,
          },
        };
      }),
    };
    const config = resolveCliConfig({ profile: "nas" });
    expect(config.ttsEnabled).toBe(true);
    const voice = createVoicePipeline(config);

    const reply = await runOneShotUtterance(config, "你好小盒", { hub, voice });
    expect(reply).toBe("回复");
    expect(voice.tts.lastSpoken ?? null).toBe("回复");
    expect(hub.inbound).toHaveBeenCalledWith("你好小盒", expect.any(Function));
  });
});
