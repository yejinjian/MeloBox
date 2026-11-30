import type { OpenAiTool } from "../models/openaiCompatible.js";
import type { ToolCall, ToolDefinition } from "./types.js";

export type ToolRegistry = {
  openAiTools(): readonly OpenAiTool[];
  execute(call: ToolCall): Promise<string>;
};

export function createToolRegistry(tools: readonly ToolDefinition[]): ToolRegistry {
  const byName = new Map<string, ToolDefinition>();
  for (const tool of tools) {
    if (byName.has(tool.name)) {
      throw new Error(`重复工具: ${tool.name}`);
    }
    byName.set(tool.name, tool);
  }

  const openAiTools: readonly OpenAiTool[] = tools.map((tool) => ({
    type: "function",
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    },
  }));

  return {
    openAiTools() {
      return openAiTools;
    },
    async execute(call) {
      const tool = byName.get(call.name);
      if (!tool) {
        return JSON.stringify({ error: `未知工具: ${call.name}` });
      }

      let args: unknown;
      try {
        args = JSON.parse(call.argumentsJson);
      } catch {
        return JSON.stringify({ error: "参数不是合法 JSON" });
      }
      if (!isArgsObject(args)) {
        return JSON.stringify({ error: "参数不是合法 JSON" });
      }

      try {
        return await tool.execute(args);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return JSON.stringify({ error: message });
      }
    },
  };
}

function isArgsObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
