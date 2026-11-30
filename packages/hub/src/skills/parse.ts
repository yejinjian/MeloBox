import { z } from "zod";

export const SkillFrontmatterSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  version: z.string().optional(),
  always: z.union([z.boolean(), z.string()]).optional(),
});

export type SkillFrontmatter = z.infer<typeof SkillFrontmatterSchema>;

export function parseSkillMarkdown(raw: string): {
  frontmatter: SkillFrontmatter;
  body: string;
} {
  const trimmed = raw.replace(/^\uFEFF/, "");
  if (!trimmed.startsWith("---")) {
    throw new Error("SKILL.md missing frontmatter (no opening ---)");
  }
  const end = trimmed.indexOf("\n---", 3);
  if (end < 0) {
    throw new Error("SKILL.md missing frontmatter (no closing ---)");
  }
  const yaml = trimmed.slice(3, end).trim();
  const body = trimmed.slice(end + 4).replace(/^\n/, "");
  const frontmatter = SkillFrontmatterSchema.parse(parseSimpleYaml(yaml));
  return { frontmatter, body };
}

/** 仅覆盖 SKILL frontmatter 常见标量，避免再引 YAML 依赖。 */
function parseSimpleYaml(yaml: string): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const line of yaml.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf(":");
    if (idx < 0) continue;
    const key = trimmed.slice(0, idx).trim();
    let value = trimmed.slice(idx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (value === "true") out[key] = true;
    else if (value === "false") out[key] = false;
    else out[key] = value;
  }
  return out;
}

export function isAlways(frontmatter: SkillFrontmatter): boolean {
  const v = frontmatter.always;
  if (typeof v === "boolean") return v;
  if (typeof v === "string") return v.toLowerCase() === "true";
  return false;
}
