import type { WikiStore } from "../wiki/store.js";
import type { ToolDefinition } from "./types.js";

export function createWikiTools(wiki: WikiStore): ToolDefinition[] {
  return [
    {
      name: "wiki_list",
      description: "列出 Wiki 全部笔记",
      parameters: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute() {
        return JSON.stringify(
          wiki.list().map((p) => ({ slug: p.slug, title: p.title, updatedAt: p.updatedAt })),
        );
      },
    },
    {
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
      execute(args) {
        const query = typeof args.query === "string" ? args.query : "";
        return JSON.stringify(
          wiki.search(query).map((p) => ({
            slug: p.slug,
            title: p.title,
            excerpt: p.content.slice(0, 200),
          })),
        );
      },
    },
    {
      name: "wiki_write",
      description: "写入或覆盖一条 Wiki 笔记。记家庭笔记时使用。",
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
      execute(args) {
        if (typeof args.slug !== "string" || !args.slug.trim()) {
          return JSON.stringify({ error: "缺少 slug" });
        }
        if (typeof args.content !== "string") {
          return JSON.stringify({ error: "缺少 content" });
        }
        const page = wiki.write({
          slug: args.slug,
          title: typeof args.title === "string" ? args.title : undefined,
          content: args.content,
        });
        return JSON.stringify({ ok: true, slug: page.slug, title: page.title });
      },
    },
  ];
}
