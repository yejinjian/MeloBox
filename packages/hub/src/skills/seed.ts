import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BUILTIN_SLUGS = [
  "family-calendar",
  "cron-manager",
  "family-todo",
  "family-weather",
  "family-notes",
  "web-summary",
] as const;

/** 把 packages/skills 播种到 workspace/skills（已存在则跳过，不覆盖用户改动）。 */
export function seedBuiltinSkills(opts: {
  workspaceDir: string;
  seedDir?: string;
}): { seeded: string[]; skipped: string[] } {
  const seedDir = opts.seedDir ?? defaultSeedDir();
  const skillsRoot = path.join(opts.workspaceDir, "skills");
  mkdirSync(skillsRoot, { recursive: true });

  const seeded: string[] = [];
  const skipped: string[] = [];

  for (const slug of BUILTIN_SLUGS) {
    const src = path.join(seedDir, slug, "SKILL.md");
    const destDir = path.join(skillsRoot, slug);
    const dest = path.join(destDir, "SKILL.md");
    if (!existsSync(src)) {
      console.warn(`[skills] seed missing: ${src}`);
      skipped.push(slug);
      continue;
    }
    if (existsSync(dest)) {
      skipped.push(slug);
      continue;
    }
    mkdirSync(destDir, { recursive: true });
    writeFileSync(dest, readFileSync(src, "utf8"), "utf8");
    seeded.push(slug);
  }

  return { seeded, skipped };
}

function defaultSeedDir(): string {
  // packages/hub/src/skills → packages/skills
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, "../../../skills");
}

export function listSeedSlugs(): string[] {
  return [...BUILTIN_SLUGS];
}

/** 测试辅助：枚举种子目录下的 slug。 */
export function discoverSeedSlugs(seedDir: string): string[] {
  if (!existsSync(seedDir)) return [];
  return readdirSync(seedDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(path.join(seedDir, d.name, "SKILL.md")))
    .map((d) => d.name);
}
