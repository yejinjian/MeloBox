import type {
  ModelStep,
  OpenAiCompatibleClient,
  OpenAiTool,
  StreamStepEvent,
} from "../../src/models/openaiCompatible.js";

export interface StepInput {
  messages: Parameters<OpenAiCompatibleClient["completeChat"]>[0]["messages"];
  tools?: readonly OpenAiTool[];
}

/**
 * 只实现 `streamStep` 的测试客户端。
 * 工具环现在只走流式，mock 只需回答「这一步是什么」。
 * 默认把 final 文本按 token 吐出，与真供应商一致（文字走 delta、步骤结果另给）；
 * 传 `onToken` 可覆盖，用来构造工具轮前言或分片形状。
 */
export function stepClient(
  handler: (input: StepInput, round: number) => ModelStep,
  opts?: { onToken?: (round: number, step: ModelStep) => string[] },
): OpenAiCompatibleClient {
  let round = 0;
  return {
    async *streamChat() {
      throw new Error("Agent 模式不应调用 streamChat");
    },
    async completeChat() {
      throw new Error("Agent 模式不应调用 completeChat");
    },
    async *streamStep(input): AsyncIterable<StreamStepEvent> {
      round += 1;
      const step = handler({ messages: input.messages, tools: input.tools }, round);
      const tokens =
        opts?.onToken?.(round, step) ??
        (step.kind === "final" ? splitForStreaming(step.content) : step.content ? [step.content] : []);
      for (const token of tokens) {
        yield { type: "token", token };
      }
      yield { type: "step", step };
    },
  };
}

/** 按两字一片切开，模拟真实分片；空串不占位。 */
function splitForStreaming(text: string): string[] {
  const out: string[] = [];
  for (let index = 0; index < text.length; index += 2) {
    out.push(text.slice(index, index + 2));
  }
  return out;
}
