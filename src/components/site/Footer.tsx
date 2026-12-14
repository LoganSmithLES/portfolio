/**
 * Footer: name and a line, the site's pages, profile links and RSS, the
 * privacy promise (no cookies, trackers or analytics), and the asset
 * credits. Once you've found one of the site's secrets, a counter appears
 * with a hint for the next.
 */
import { Link } from "react-router-dom";
import { SITE } from "../../site.config";
import { EXTERNAL_REL } from "../../lib/safety";
import { SECRETS, useSecrets } from "../../lib/secrets";
import { shop } from "../../content/shop";
import { GitHubIcon, LinkedInIcon, Monogram, RssIcon } from "./icons";

const PAGES = [
  { to: "/#projects", label: "Work" },
  { to: "/#experience", label: "Experience" },
  { to: "/research", label: "Research" },
  { to: "/blog", label: "Notes" },
  { to: "/games", label: "Games" },
  { to: "/about", label: "About" },
  { to: "/cv", label: "CV" },
  { to: "/live", label: "Live trackers" },
  ...(shop.open ? [{ to: "/shop", label: "Shop" }] : []),
  { to: "/support", label: "Support" },
  { to: "/privacy", label: "Privacy & credits" },
  { to: "/terms", label: "Terms of use" },
];

function SecretCounter() {
  const found = useSecrets((s) => s.found);
  if (found.size === 0) return null;
  const next = SECRETS.find((s) => !found.has(s.id));
  return (
    <p className="serif mt-6 text-[14px] italic text-ink-3">
      <span className="text-red">✦</span> Secrets found: {found.size} of {SECRETS.length}.{" "}
      {next ? `Hint: ${next.hint}` : "That's all of them. There are more on the moon."}
    </p>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mx-auto w-full max-w-7xl px-5 pt-10 pb-12 sm:px-10 print:hidden">
      <div className="grid gap-10 border-t border-rule pt-10 md:grid-cols-[1.3fr_1fr_auto]">
        <div className="flex items-start gap-4">
          <Monogram className="h-10 w-10 shrink-0 text-ink" />
          <div>
            <p className="display text-[1.3rem] leading-none">{SITE.author}</p>
            <p className="serif mt-2 text-[15px] italic text-ink-2">Robotics, games, and one day, space.</p>
          </div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-2.5 text-[14px]">
          {PAGES.map((p) => (
            <Link key={p.to} to={p.to} className="text-ink-2 transition-colors hover:text-ink">
              {p.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-start gap-5 text-ink-2">
          <a href={SITE.github} target="_blank" rel={EXTERNAL_REL} className="hover:text-ink">
            <GitHubIcon className="h-5 w-5" title="GitHub" />
          </a>
          <a href={SITE.linkedin} target="_blank" rel={EXTERNAL_REL} className="hover:text-ink">
            <LinkedInIcon className="h-5 w-5" title="LinkedIn" />
          </a>
          <a href={`${import.meta.env.BASE_URL}rss.xml`} className="hover:text-ink">
            <RssIcon className="h-5 w-5" title="RSS feed for the blog" />
          </a>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 text-[12.5px] leading-relaxed text-ink-3">
        <p>
          <Link to="/privacy#cookies" className="link text-ink-2">
            No cookies, no trackers, no analytics.
          </Link>{" "}
          <Link to="/privacy" className="link">
            Privacy
          </Link>
          {" · "}
          <Link to="/terms" className="link">
            Terms
          </Link>
          .{" "}
          Moon, Earth and Milky Way imagery: NASA (public domain). Regolith texture: Poly Haven (CC0). Map data: Natural
          Earth.
        </p>
        <p>© {year} {SITE.author}</p>
      </div>
      <SecretCounter />
    </footer>
  );
}
