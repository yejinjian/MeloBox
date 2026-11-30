import type { WikiStore } from "../wiki/store.js";

export const WIKI_TOOL_DEFINITIONS = [
  {
    type: "function" as const,
    function: {
      name: "wiki_list",
      description: "列出 Wiki 全部笔记",
      parameters: { type: "object", properties: {}, additionalProperties: false },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "wiki_search",
      description: "按关键词检索 Wiki 笔记",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "搜索词" },
        },
        required: ["query"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "wiki_write",
      description: "写入或覆盖一条 Wiki 笔记",
      parameters: {
        type: "object",
        properties: {
          slug: { type: "string", description: "短横线 slug，如 购物-周末" },
          title: { type: "string" },
          content: { type: "string" },
        },
        required: ["slug", "content"],
        additionalProperties: false,
      },
    },
  },
];

export function executeWikiTool(
  wiki: WikiStore,
  name: string,
  argsJson: string,
): string {
  let args: Record<string, unknown> = {};
  try {
    args = argsJson ? (JSON.parse(argsJson) as Record<string, unknown>) : {};
  } catch {
    return JSON.stringify({ error: "参数不是合法 JSON" });
  }

  if (name === "wiki_list") {
    return JSON.stringify(
      wiki.list().map((p) => ({ slug: p.slug, title: p.title, updatedAt: p.updatedAt })),
    );
  }

  if (name === "wiki_search") {
    const query = String(args.query ?? "");
    return JSON.stringify(
      wiki.search(query).map((p) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.content.slice(0, 200),
      })),
    );
  }

  if (name === "wiki_write") {
    const page = wiki.write({
      slug: String(args.slug ?? ""),
      title: args.title ? String(args.title) : undefined,
      content: String(args.content ?? ""),
    });
    return JSON.stringify({ ok: true, slug: page.slug, title: page.title });
  }

  return JSON.stringify({ error: `未知工具: ${name}` });
}
