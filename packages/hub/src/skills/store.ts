import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { isAlways, parseSkillMarkdown } from "./parse.js";

export interface SkillRecord {
  slug: string;
  name: string;
  description: string;
  version?: string;
  always: boolean;
  enabled: boolean;
  body: string;
  path: string;
}

interface SkillsConfigFile {
  disabled_skills?: string[];
}

export function createSkillsStore(opts: { workspaceDir: string }) {
  const skillsRoot = path.join(opts.workspaceDir, "skills");
  const configPath = path.join(skillsRoot, ".skills_config.json");

  function ensureRoot(): void {
    mkdirSync(skillsRoot, { recursive: true });
  }

  function readDisabled(): Set<string> {
    if (!existsSync(configPath)) return new Set();
    try {
      const raw = JSON.parse(readFileSync(configPath, "utf8")) as SkillsConfigFile;
      return new Set((raw.disabled_skills ?? []).map(String));
    } catch {
      return new Set();
    }
  }

  function writeDisabled(disabled: Set<string>): void {
    ensureRoot();
    const payload: SkillsConfigFile = {
      disabled_skills: [...disabled].sort(),
    };
    writeFileSync(configPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  }

  function list(): SkillRecord[] {
    ensureRoot();
    const disabled = readDisabled();
    const slugs = readdirSync(skillsRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    const items: SkillRecord[] = [];
    for (const slug of slugs) {
      const skillPath = path.join(skillsRoot, slug, "SKILL.md");
      if (!existsSync(skillPath)) continue;
      try {
        const raw = readFileSync(skillPath, "utf8");
        const { frontmatter, body } = parseSkillMarkdown(raw);
        items.push({
          slug,
          name: frontmatter.name,
          description: frontmatter.description,
          version: frontmatter.version,
          always: isAlways(frontmatter),
          enabled: !disabled.has(slug),
          body,
          path: skillPath,
        });
      } catch (err) {
        console.warn(`[skills] skip ${slug}:`, err instanceof Error ? err.message : err);
      }
    }
    return items.sort((a, b) => a.slug.localeCompare(b.slug));
  }

  function get(slug: string): SkillRecord | undefined {
    return list().find((s) => s.slug === slug);
  }

  function setEnabled(slug: string, enabled: boolean): SkillRecord | undefined {
    const skill = get(slug);
    if (!skill) return undefined;
    const disabled = readDisabled();
    if (enabled) disabled.delete(slug);
    else disabled.add(slug);
    writeDisabled(disabled);
    return get(slug);
  }

  function writeSkill(slug: string, markdown: string): SkillRecord {
    ensureRoot();
    parseSkillMarkdown(markdown);
    const dir = path.join(skillsRoot, slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, "SKILL.md"), markdown, "utf8");
    const loaded = get(slug);
    if (!loaded) throw new Error(`写入后无法加载 skill: ${slug}`);
    return loaded;
  }

  /** Agent 模式注入：启用 skill 的摘要；always 的附带正文片段。 */
  function buildPromptSection(maxBodyChars = 1200, onlySlugs?: readonly string[]): string {
    const allow = onlySlugs ? new Set(onlySlugs) : null;
    const enabled = list().filter((s) => s.enabled && (!allow || allow.has(s.slug)));
    if (!enabled.length) return "";

    const lines = ["可用技能（按需遵循 SKILL 说明）："];
    for (const skill of enabled) {
      lines.push(`- ${skill.slug}: ${skill.description}`);
      if (skill.always) {
        const excerpt = skill.body.trim().slice(0, maxBodyChars);
        lines.push(`  <<${skill.slug}>>\n${excerpt}\n  <</${skill.slug}>>`);
      }
    }
    return lines.join("\n");
  }

  return {
    skillsRoot,
    list,
    get,
    setEnabled,
    writeSkill,
    buildPromptSection,
  };
}

export type SkillsStore = ReturnType<typeof createSkillsStore>;
