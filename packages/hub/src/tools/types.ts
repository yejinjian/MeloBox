export type ToolCallId = string & { readonly __brand: "ToolCallId" };

export function isToolCallId(value: string): value is ToolCallId {
  return value.length > 0;
}

export type ToolCall = {
  id: ToolCallId;
  name: string;
  argumentsJson: string;
};

export type ToolParameters = {
  type: "object";
  properties: Readonly<Record<string, unknown>>;
  required?: readonly string[];
  additionalProperties: false;
};

export type ToolDefinition = {
  name: string;
  description: string;
  parameters: ToolParameters;
  execute: (args: Readonly<Record<string, unknown>>) => string | Promise<string>;
};
