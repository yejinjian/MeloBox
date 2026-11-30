import type { WikiStore } from "../wiki/store.js";

/** 无 LLM Key 时的演示路径：从口语里抽出笔记并写入 Wiki。 */
export function tryLocalNotesWrite(wiki: WikiStore, userText: string): string | null {
  const text = userText.trim();
  const matched =
    text.match(/^(?:记一下|写笔记|备忘)[：:\s]*(.+)$/u) ||
    text.match(/^把[「"](.+)[」"]记下来$/u);

  if (!matched?.[1]) return null;

  const content = matched[1].trim();
  if (!content) return null;

  const title = content.slice(0, 24);
  const slug = `note-${Date.now().toString(36)}`;
  const page = wiki.write({ slug, title, content });
  return `已写入 Wiki「${page.title}」（slug: ${page.slug}）。可在工作台 Wiki 中查看。`;
}
