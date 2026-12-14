#!/usr/bin/env node
/**
 * Privacy check for the built site (run after `vite build`; the deploy
 * workflow runs it before publishing, and fails the deploy if it fails).
 *
 * The site promises no cookies, no storage, no trackers, no third-party
 * requests and no plain email address. This reads every file in dist/ and
 * fails if any of that stops being true, so a library update, a pasted
 * embed or a careless edit can't quietly break the promise.
 *
 * What it checks:
 *   1. No known tracker, analytics, ad or CDN domain anywhere in the build.
 *   2. index.html loads nothing from another site, and carries the CSP.
 *   3. Nothing writes cookies, localStorage, IndexedDB or sends beacons.
 *      (React Router contains one sessionStorage write, for view-transition
 *      bookkeeping; it only runs for links marked viewTransition, which the
 *      site doesn't use. It's allowed by name and nothing else is.)
 *   4. No email address in plain text (the real one is assembled on click,
 *      see src/lib/safety.ts).
 *
 * Usage: node scripts/privacy-check.mjs [dist-folder]
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const dist = process.argv[2] ?? "dist";
const TEXT = /\.(html|js|mjs|css|json|xml|txt|svg|webmanifest)$/i;

const TRACKERS =
  /google-analytics\.com|googletagmanager\.com|gtag\(|facebook\.net|connect\.facebook|hotjar|clarity\.ms|segment\.(io|com)|mixpanel|doubleclick.net|plausible\.io|umami\.is|cloudflareinsights|sentry\.io|newrelic|fullstory|tiktok\.com\/i18n\/pixel|fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com|cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|youtube\.com\/embed|platform\.twitter\.com/i;
const WRITES = [
  [/document\.cookie\s*=(?!=)/, "writes a cookie"],
  [/localStorage\.setItem|localStorage\[[^\]]+\]\s*=(?!=)/, "writes localStorage"],
  [/indexedDB\.open/, "opens IndexedDB"],
  [/sendBeacon/, "sends a beacon"],
];
const SESSION_WRITE = /sessionStorage\.setItem\(/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
// Addresses that may appear: none yet. Add generic ones here (never your own).
const EMAIL_ALLOW = new Set([]);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const problems = [];
let files;
try {
  files = walk(dist).filter((f) => TEXT.test(f));
} catch {
  console.error(`privacy-check: no ${dist}/ folder. Run the build first.`);
  process.exit(1);
}

for (const file of files) {
  const name = relative(dist, file);
  const text = readFileSync(file, "utf8");

  const tracker = text.match(TRACKERS);
  if (tracker) problems.push(`${name}: mentions ${tracker[0]} (tracker, analytics or CDN)`);

  for (const [pattern, what] of WRITES) if (pattern.test(text)) problems.push(`${name}: ${what}`);

  const sessionWrites = text.match(SESSION_WRITE)?.length ?? 0;
  if (sessionWrites > 0 && !(sessionWrites === 1 && text.includes("remix-router-transitions"))) {
    problems.push(`${name}: writes sessionStorage (${sessionWrites}x), beyond React Router's unused view-transition store`);
  }

  // Skip binary-ish data URIs and minified number soup that can look like addresses.
  for (const m of text.matchAll(EMAIL)) {
    const address = m[0];
    if (EMAIL_ALLOW.has(address.toLowerCase())) continue;
    if (/^[0-9.]+@/.test(address) || /\.(png|jpg|svg|js|css|woff2?)$/i.test(address)) continue;
    problems.push(`${name}: plain email address "${address}"`);
  }
}

const html = readFileSync(join(dist, "index.html"), "utf8");
for (const m of html.matchAll(/<(script|link|img|iframe)\b[^>]*\b(src|href)="(https?:)?\/\/[^"]+"/gi)) {
  if (/rel="(canonical|alternate)"/.test(m[0])) continue;
  problems.push(`index.html: loads from another site: ${m[0]}`);
}
if (!/http-equiv="Content-Security-Policy"/i.test(html)) problems.push("index.html: the Content-Security-Policy meta tag is missing");
if (/<iframe/i.test(html)) problems.push("index.html: contains an iframe");

if (problems.length) {
  console.error(`privacy-check: ${problems.length} problem(s) in ${dist}/\n  - ${problems.join("\n  - ")}`);
  console.error("\nThe site promises no cookies, storage, trackers or third-party requests (see /privacy). Fix these, or update the promise first.");
  process.exit(1);
}
console.log(`privacy-check: ${files.length} files checked. No cookies, storage writes, trackers, outside requests or plain email addresses.`);
