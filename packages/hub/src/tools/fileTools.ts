import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { resolveWorkspacePath } from "./sandbox.js";
import type { ToolDefinition } from "./types.js";

const MAX_READ_CHARS = 32_000;

export function createFileTools(workspaceDir: string): ToolDefinition[] {
  return [
    {
      name: "file_list",
      description: "列出工作区内某相对目录下的文件与子目录（不含递归）",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string",
            description: "相对工作区的目录路径，默认 .",
          },
        },
        additionalProperties: false,
      },
      execute(args) {
        const rel = typeof args.path === "string" && args.path.trim() ? args.path : ".";
        try {
          const abs = resolveWorkspacePath(workspaceDir, rel);
          const entries = readdirSync(abs, { withFileTypes: true }).map((entry) => ({
            name: entry.name,
            type: entry.isDirectory() ? "dir" : "file",
          }));
          return JSON.stringify({ path: rel, entries });
        } catch (err) {
          return jsonError(err);
        }
      },
    },
    {
      name: "file_read",
      description: "读取工作区内文本文件内容（有长度上限）",
      parameters: {
        type: "object",
        properties: {
          path: { type: "string", description: "相对工作区的文件路径" },
        },
        required: ["path"],
        additionalProperties: false,
      },
      execute(args) {
        if (typeof args.path !== "string" || !args.path.trim()) {
          return JSON.stringify({ error: "缺少 path" });
        }
        try {
          const abs = resolveWorkspacePath(workspaceDir, args.path);
          const st = statSync(abs);
          if (!st.isFile()) {
            return JSON.stringify({ error: "不是文件" });
          }
          const text = readFileSync(abs, "utf8");
          const truncated = text.length > MAX_READ_CHARS;
          return JSON.stringify({
            path: args.path,
            content: truncated ? text.slice(0, MAX_READ_CHARS) : text,
            truncated,
          });
        } catch (err) {
          return jsonError(err);
        }
      },
    },
  ];
}

function jsonError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  return JSON.stringify({ error: message });
}

/** 测试辅助：拼出工作区内的绝对路径。 */
export function workspaceJoin(workspaceDir: string, ...parts: string[]): string {
  return path.join(workspaceDir, ...parts);
}
