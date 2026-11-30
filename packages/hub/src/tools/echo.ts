import type { ToolDefinition } from "./types.js";

/** 成功体用 JSON 字段，和后续工具的 `{"error"}` 失败体同一读法。 */
export const echoTool: ToolDefinition = {
  name: "echo",
  description: "回声。把 text 原样放进 JSON 的 echo 字段。",
  parameters: {
    type: "object",
    properties: {
      text: { type: "string", description: "要回声的文本" },
    },
    required: ["text"],
    additionalProperties: false,
  },
  execute(args) {
    const text = args.text;
    if (typeof text !== "string") {
      return JSON.stringify({ error: "text 必须是字符串" });
    }
    return JSON.stringify({ echo: text });
  },
};
