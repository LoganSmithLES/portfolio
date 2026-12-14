---
title: Your title here
date: 2026-01-31
summary: One or two sentences — shown on the blog index, the home page and in the RSS feed.
tags: [robots, ideas]
draft: true
---

Files starting with an underscore (like this one) are ignored. To write a post:

1. Copy this file and rename it — the file name becomes the URL, e.g. `my-first-rover.md` → `/blog/my-first-rover`.
2. Fill in the block between the `---` lines. The date must be `YYYY-MM-DD`.
3. Write in normal Markdown: **bold**, *italics*, [links](https://example.com), lists, `code`, > quotes, and tables.
4. Leave `draft: true` while you're writing — drafts show when running `npm run dev` but never go live.
5. Flip it to `draft: false`, commit and push. The site and the RSS feed update automatically.

Images: put them in `public/images/blog/` and reference them as `![alt text](images/blog/your-picture.jpg)`.

Raw HTML is deliberately not rendered (it's a security measure), so stick to Markdown.
