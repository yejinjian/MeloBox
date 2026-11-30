import { assertSafeOutboundUrl } from "./urlGuard.js";
import type { ToolDefinition } from "./types.js";

const MAX_CHARS = 24_000;

export function createWebFetchTool(opts?: {
  fetchImpl?: typeof fetch;
}): ToolDefinition {
  const fetchImpl = opts?.fetchImpl ?? fetch;
  return {
    name: "web_fetch",
    description: "抓取公开 https/http 网页文本，供摘要使用。禁止内网与本机地址。",
    parameters: {
      type: "object",
      properties: {
        url: { type: "string", description: "要抓取的 URL" },
      },
      required: ["url"],
      additionalProperties: false,
    },
    async execute(args) {
      if (typeof args.url !== "string" || !args.url.trim()) {
        return JSON.stringify({ error: "缺少 url" });
      }
      let url: URL;
      try {
        url = assertSafeOutboundUrl(args.url.trim());
      } catch (err) {
        return JSON.stringify({
          error: err instanceof Error ? err.message : String(err),
        });
      }

      try {
        const response = await fetchImpl(url, {
          redirect: "manual",
          headers: { accept: "text/html,text/plain,*/*" },
        });
        if (response.status >= 300 && response.status < 400) {
          return JSON.stringify({ error: `拒绝跟随重定向 (${response.status})` });
        }
        if (!response.ok) {
          return JSON.stringify({ error: `抓取失败 (${response.status})` });
        }
        const raw = await response.text();
        const text = stripTags(raw);
        const truncated = text.length > MAX_CHARS;
        return JSON.stringify({
          url: url.toString(),
          content: truncated ? text.slice(0, MAX_CHARS) : text,
          truncated,
        });
      } catch (err) {
        return JSON.stringify({
          error: err instanceof Error ? err.message : String(err),
        });
      }
    },
  };
}

function stripTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
