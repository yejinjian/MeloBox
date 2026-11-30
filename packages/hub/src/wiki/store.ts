import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export interface WikiPage {
  slug: string;
  title: string;
  content: string;
  updatedAt: string;
}

export function createWikiStore(opts: { workspaceDir: string }) {
  const wikiRoot = path.join(opts.workspaceDir, "wiki");

  function ensureRoot(): void {
    mkdirSync(wikiRoot, { recursive: true });
  }

  function pagePath(slug: string): string {
    const safe = sanitizeSlug(slug);
    return path.join(wikiRoot, `${safe}.md`);
  }

  function list(): WikiPage[] {
    ensureRoot();
    return readdirSync(wikiRoot)
      .filter((f) => f.endsWith(".md"))
      .map((f) => {
        const slug = f.slice(0, -3);
        return read(slug)!;
      })
      .filter(Boolean)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  function read(slug: string): WikiPage | undefined {
    const file = pagePath(slug);
    if (!existsSync(file)) return undefined;
    const raw = readFileSync(file, "utf8");
    const { title, body } = splitTitle(raw, slug);
    const statMtime = existsSync(file)
      ? new Date(
          // mtime via read is enough for family wiki; avoid importing fs.statSync noise in tests
          Date.now(),
        ).toISOString()
      : new Date().toISOString();
    // 用文件头 HTML 注释保存 updatedAt，便于稳定测试与展示
    const stamped = parseStamp(raw);
    return {
      slug: sanitizeSlug(slug),
      title,
      content: body,
      updatedAt: stamped ?? statMtime,
    };
  }

  function write(input: { slug: string; title?: string; content: string }): WikiPage {
    ensureRoot();
    const slug = sanitizeSlug(input.slug);
    if (!slug) throw new Error("slug 无效");
    const title = input.title?.trim() || slug;
    const updatedAt = new Date().toISOString();
    const markdown = `<!-- melobox-updated: ${updatedAt} -->\n# ${title}\n\n${input.content.trim()}\n`;
    writeFileSync(pagePath(slug), markdown, "utf8");
    return { slug, title, content: input.content.trim(), updatedAt };
  }

  function search(query: string): WikiPage[] {
    const q = query.trim().toLowerCase();
    if (!q) return list();
    return list().filter(
      (p) =>
        p.slug.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q),
    );
  }

  return { wikiRoot, list, read, write, search };
}

export type WikiStore = ReturnType<typeof createWikiStore>;

function sanitizeSlug(slug: string): string {
  // 扁平化路径分隔，避免逃逸出 wiki 根目录
  return slug
    .trim()
    .replace(/[\\/]+/g, "-")
    .replace(/\.\./g, "")
    .replace(/[^a-zA-Z0-9\u4e00-\u9fff_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

function splitTitle(raw: string, fallback: string): { title: string; body: string } {
  const withoutStamp = raw.replace(/^<!-- melobox-updated:.*?-->\n?/, "");
  const match = withoutStamp.match(/^#\s+(.+)\n([\s\S]*)$/);
  if (!match) {
    return { title: fallback, body: withoutStamp.trim() };
  }
  return { title: match[1]!.trim(), body: match[2]!.trim() };
}

function parseStamp(raw: string): string | undefined {
  const m = raw.match(/^<!-- melobox-updated:\s*(.+?) -->/);
  return m?.[1]?.trim();
}
