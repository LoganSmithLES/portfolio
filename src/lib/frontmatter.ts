/**
 * Minimal YAML-ish frontmatter parser for blog posts.
 *
 * Supports exactly what the posts use — `key: value`, quoted strings,
 * `true`/`false`, and inline lists like `tags: [robots, life]` — so we avoid
 * pulling a Node-only YAML library into the browser bundle. It runs both in
 * the browser (rendering posts) and in the build (generating rss.xml).
 */
export interface PostMeta {
  title: string;
  date: string; // YYYY-MM-DD
  summary: string;
  tags: string[];
  draft: boolean;
}

export interface ParsedPost {
  meta: PostMeta;
  body: string;
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

function parseValue(raw: string): string | boolean | string[] {
  const v = raw.trim();
  if (v === "true") return true;
  if (v === "false") return false;
  if (v.startsWith("[") && v.endsWith("]")) {
    return v
      .slice(1, -1)
      .split(",")
      .map((s) => s.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
  }
  return v.replace(/^["']|["']$/g, "");
}

export function parseFrontmatter(source: string): ParsedPost {
  const match = FRONTMATTER.exec(source);
  if (!match) throw new Error("Blog post is missing its --- frontmatter --- block");

  const fields: Record<string, string | boolean | string[]> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1 || line.trimStart().startsWith("#")) continue;
    fields[line.slice(0, idx).trim()] = parseValue(line.slice(idx + 1));
  }

  const date = String(fields.date ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Blog post date must be YYYY-MM-DD, got "${date}"`);

  return {
    meta: {
      title: String(fields.title ?? "Untitled"),
      date,
      summary: String(fields.summary ?? ""),
      tags: Array.isArray(fields.tags) ? fields.tags : [],
      draft: fields.draft === true,
    },
    body: match[2].trim(),
  };
}
