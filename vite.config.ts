/**
 * Vite build configuration.
 *
 * Besides the standard React setup this adds a few small build-time plugins:
 *  - blogPosts: hands the Markdown posts to the app, leaving drafts out of
 *    production builds entirely, so unpublished writing can't be read from
 *    the published JavaScript.
 *  - preloadFonts: preloads the two fonts the first screen needs.
 *  - securityHeaders: injects a Content-Security-Policy + referrer policy into
 *    the production HTML (GitHub Pages can't send custom HTTP headers, so a
 *    <meta> tag is the only option). Dev is left alone because Vite's hot
 *    reload needs inline scripts.
 *  - spaFallback: copies index.html to each page's address (cv/index.html,
 *    blog/some-post/index.html...) so GitHub Pages serves them as normal
 *    pages, and to 404.html so any other path still loads the app.
 *  - rssFeed: turns the Markdown posts in src/content/blog into /rss.xml so
 *    people can follow the blog without any social-media account, and writes
 *    /sitemap.xml (every page and published post) for search engines.
 */
import react from "@vitejs/plugin-react";
import { defineConfig, normalizePath, type Plugin } from "vite";
import { copyFileSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseFrontmatter } from "./src/lib/frontmatter.ts";
import { SITE } from "./src/site.config.ts";

const CSP = [
  "default-src 'self'",
  // Rapier (the physics engine) compiles WebAssembly at runtime.
  "script-src 'self' 'wasm-unsafe-eval'",
  // React/drei/framer-motion set inline style attributes; no inline <script> is ever allowed.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' data: blob:",
  "media-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "manifest-src 'self'",
  "upgrade-insecure-requests",
].join("; ");

function securityHeaders(): Plugin {
  return {
    name: "security-headers",
    apply: "build",
    transformIndexHtml(html) {
      // Placed right after <meta charset>, which must stay first in <head>.
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`
      );
    },
  };
}

/**
 * Preloads the two font files the first screen needs (heading and body text),
 * so they download alongside the CSS instead of after it has been parsed.
 * The names carry a content hash, so they're looked up in the build output.
 */
function preloadFonts(): Plugin {
  const wanted = [/archivo-latin-wdth-normal-[\w-]+\.woff2$/, /ibm-plex-sans-latin-400-normal-[\w-]+\.woff2$/];
  return {
    name: "preload-fonts",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}).filter((f) => wanted.some((re) => re.test(f)));
        const links = files.map((f) => `    <link rel="preload" as="font" type="font/woff2" href="${SITE.basePath}${f}" crossorigin />`).join("\n");
        return links ? html.replace("</title>", `</title>\n${links}`) : html;
      },
    },
  };
}

const BLOG_DIR = resolve(import.meta.dirname, "src/content/blog");
const POSTS_ID = "virtual:blog-posts";

/** Every post file (not the _template), as { slug, raw Markdown }. */
function readPosts() {
  return readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => ({ slug: f.replace(/\.md$/, ""), raw: readFileSync(resolve(BLOG_DIR, f), "utf8") }));
}

/** Published posts, newest first. */
const publishedPosts = () =>
  readPosts()
    .map((p) => ({ slug: p.slug, ...parseFrontmatter(p.raw) }))
    .filter((p) => !p.meta.draft)
    .sort((a, b) => b.meta.date.localeCompare(a.meta.date));

/** The site's pages (paths under the base path), for the sitemap and the per-page copies of index.html. */
const PAGES = ["about", "cv", "research", "blog", "games", "games/miner", "live", "support", "privacy", "terms"];
/** Pages that exist but aren't listed for search engines (the shop while it's closed, the 3D mission). */
const UNLISTED = ["shop", "mission"];

/**
 * Supplies the blog posts to the app as the module "virtual:blog-posts"
 * (see src/lib/blog.ts), and keeps unpublished writing out of the published
 * files. Hiding a draft at run time isn't enough: its text, and even its
 * file name, would still sit inside the built JavaScript for anyone to read.
 * So production builds leave drafts and the template out of the list
 * altogether; a draft never leaves this machine until its `draft: true`
 * line is removed. While developing, drafts are included and the page
 * reloads when a post is edited.
 */
function blogPosts(): Plugin {
  let building = false;
  return {
    name: "blog-posts",
    config(_, env) {
      building = env.command === "build";
    },
    resolveId(id) {
      return id === POSTS_ID ? `\0${POSTS_ID}` : null;
    },
    load(id) {
      if (id !== `\0${POSTS_ID}`) return null;
      const posts = readPosts().filter((p) => !building || !parseFrontmatter(p.raw).meta.draft);
      return `export default ${JSON.stringify(posts)};`;
    },
    handleHotUpdate({ file, server }) {
      if (!normalizePath(file).startsWith(normalizePath(BLOG_DIR))) return;
      const mod = server.moduleGraph.getModuleById(`\0${POSTS_ID}`);
      if (mod) server.moduleGraph.invalidateModule(mod);
      server.ws.send({ type: "full-reload" });
      return [];
    },
  };
}

function spaFallback(): Plugin {
  return {
    name: "spa-404-fallback",
    apply: "build",
    closeBundle() {
      const dist = resolve(import.meta.dirname, "dist");
      const index = resolve(dist, "index.html");
      copyFileSync(index, resolve(dist, "404.html"));
      // A real copy at each page's address too, so /portfolio/cv/ is served
      // as a normal page (200) instead of through 404.html. Search engines
      // skip 404s, and link previews (LinkedIn, WhatsApp) show them as broken.
      for (const page of [...PAGES, ...UNLISTED, ...publishedPosts().map((p) => `blog/${p.slug}`)]) {
        mkdirSync(resolve(dist, page), { recursive: true });
        copyFileSync(index, resolve(dist, page, "index.html"));
      }
    },
  };
}

const escapeXml = (s: string) =>
  s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

function rssFeed(): Plugin {
  return {
    name: "rss-feed",
    apply: "build",
    generateBundle() {
      const posts = publishedPosts();

      const items = posts
        .map((p) => {
          const url = `${SITE.url}blog/${p.slug}/`;
          return `    <item>
      <title>${escapeXml(p.meta.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${new Date(p.meta.date + "T12:00:00Z").toUTCString()}</pubDate>
      <description>${escapeXml(p.meta.summary)}</description>
    </item>`;
        })
        .join("\n");

      // Trailing slashes: that's the address GitHub Pages serves each page's index.html at, with no redirect.
      const pages = ["", ...PAGES.map((p) => `${p}/`), ...posts.map((p) => `blog/${p.slug}/`)];
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url><loc>${SITE.url}${page}</loc></url>`).join("\n")}
</urlset>
`,
      });

      this.emitFile({
        type: "asset",
        fileName: "rss.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(SITE.author)} — Field Notes</title>
    <link>${SITE.url}blog</link>
    <description>${escapeXml(SITE.feedDescription)}</description>
    <language>en-gb</language>
${items}
  </channel>
</rss>
`,
      });
    },
  };
}

export default defineConfig({
  base: SITE.basePath,
  plugins: [blogPosts(), react(), securityHeaders(), preloadFonts(), spaFallback(), rssFeed()],
  build: {
    // The 3D engine chunk is big by nature and is only loaded on demand.
    chunkSizeWarningLimit: 4000,
  },
});
