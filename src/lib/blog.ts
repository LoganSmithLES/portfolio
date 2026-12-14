/**
 * Loads every Markdown post in src/content/blog. The list arrives through
 * the "virtual:blog-posts" module, which the blogPosts plugin in
 * vite.config.ts builds from the files (and from which it leaves drafts out
 * in production, so unpublished text never ships).
 *
 * To publish a post: copy src/content/blog/_template.md to a new file named
 * like "my-post-title.md" (the file name becomes the URL), fill in the
 * frontmatter, write, and push. Files starting with "_" are ignored.
 * Posts marked `draft: true` show up while developing (with a "draft" badge)
 * but are left out of the production site and the RSS feed, and their text
 * is stripped from the built files altogether (see vite.config.ts).
 */
import files from "virtual:blog-posts";
import { parseFrontmatter, type PostMeta } from "./frontmatter";

export interface Post extends PostMeta {
  slug: string;
  body: string;
  readingMinutes: number;
}

export const posts: Post[] = files
  .map(({ slug, raw }) => {
    const { meta, body } = parseFrontmatter(raw);
    const words = body.split(/\s+/).filter(Boolean).length;
    return { ...meta, slug, body, readingMinutes: Math.max(1, Math.round(words / 220)) };
  })
  .filter((p) => import.meta.env.DEV || !p.draft)
  .sort((a, b) => b.date.localeCompare(a.date));

export function getPost(slug: string | undefined): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export const allTags = [...new Set(posts.flatMap((p) => p.tags))].sort();

export function formatDate(iso: string): string {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
