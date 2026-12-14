/**
 * Small security/privacy helpers used across the site.
 */

/**
 * Only lets through link targets we actually want: https pages, mailto,
 * and same-site paths. Anything else (javascript:, data:, http:) returns
 * null, so a typo or a pasted link in profile.ts can never become an
 * injection point.
 */
export function safeHref(url: string | undefined | null): string | null {
  if (!url) return null;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "mailto:") return parsed.href;
  } catch {
    /* fall through */
  }
  return null;
}

/** rel attribute for every outbound link: no window.opener access, no referrer. */
export const EXTERNAL_REL = "noopener noreferrer";

// The address is stored split and reversed so simple scrapers reading the
// built JS/HTML don't harvest it; it's only assembled when someone clicks.
const EMAIL_PARTS = ["moc.liamg", "selhtimsnagol"];

export function revealEmail(): string {
  return `${EMAIL_PARTS[1].split("").reverse().join("")}@${EMAIL_PARTS[0].split("").reverse().join("")}`;
}

export function openEmail() {
  window.location.href = `mailto:${revealEmail()}`;
}

/**
 * Basic clickjacking defence. GitHub Pages can't send a frame-ancestors
 * header (and CSP <meta> ignores that directive), so if another site embeds
 * us in an iframe we refuse to render inside it.
 */
export function isFramedByAnotherSite(): boolean {
  try {
    return window.top !== window.self;
  } catch {
    return true; // cross-origin parent: accessing window.top threw
  }
}
