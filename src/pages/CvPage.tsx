/**
 * /cv — the whole site as a one-page CV, built from the same data as the
 * home page (content/profile.ts and content/research.ts), so it never goes
 * out of date. "Print or save as PDF" uses the browser's own print dialog;
 * the print styles in index.css drop the header, footer and colours.
 *
 * Privacy: no phone number, no address, nothing below country level. The
 * email address stays hidden until someone asks for it, or prints the page
 * (a printed CV needs it): it's assembled just before printing, never before.
 */
import { useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import { profile } from "../content/profile";
import { publications } from "../content/research";
import { SITE } from "../site.config";
import { EXTERNAL_REL, revealEmail } from "../lib/safety";
import { usePageTitle } from "../lib/usePageTitle";
import { Arrow } from "../components/site/ui";

/** "https://github.com/LoganSmithLES" → "github.com/LoganSmithLES" */
const bare = (url: string) => url.replace(/^https:\/\//, "").replace(/\/$/, "");

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 break-inside-avoid-page print:mt-6">
      <h2 className="border-b border-rule pb-2 font-mono text-[12px] uppercase tracking-[0.16em] text-red">{title}</h2>
      <div className="mt-4 space-y-5 print:mt-3 print:space-y-3">{children}</div>
    </section>
  );
}

function Item({ title, where, when, children }: { title: string; where?: string; when?: string; children?: ReactNode }) {
  return (
    <div className="break-inside-avoid">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 className="text-[16px] font-semibold leading-snug text-ink print:text-[12.5pt]">
          {title}
          {where && <span className="font-normal text-ink-2">, {where}</span>}
        </h3>
        {when && <span className="font-mono text-[12px] text-ink-3 print:text-[9pt]">{when}</span>}
      </div>
      {children}
    </div>
  );
}

const Para = ({ children }: { children: ReactNode }) => (
  <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2 print:text-[10.5pt] print:leading-snug">{children}</p>
);

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 space-y-1">
      {items.map((b) => (
        <li key={b} className="flex gap-3 text-[14px] leading-snug text-ink-2 print:text-[10pt]">
          <span className="mt-[0.6em] h-px w-3 shrink-0 bg-red" aria-hidden="true" />
          {b}
        </li>
      ))}
    </ul>
  );
}

function EmailLine() {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    // The print snapshot is taken straight after this event, so render synchronously.
    const show = () => flushSync(() => setEmail(revealEmail()));
    window.addEventListener("beforeprint", show);
    return () => window.removeEventListener("beforeprint", show);
  }, []);
  if (email) return <span className="select-all">{email}</span>;
  return (
    <button type="button" onClick={() => setEmail(revealEmail())} className="link text-ink">
      show email
    </button>
  );
}

export default function CvPage() {
  usePageTitle("CV");
  const featured = profile.projects.filter((p) => p.featured);
  const others = profile.projects.filter((p) => !p.featured);
  const web = [SITE.github, SITE.linkedin, SITE.orcid];

  return (
    <div className="mx-auto max-w-[52rem] px-5 py-12 sm:px-10 sm:py-16 print:max-w-none print:p-0">
      <div className="mb-12 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 print:hidden">
        <Link to="/" className="btn btn-ghost text-[14px]">
          <Arrow dir="left" /> Back to the site
        </Link>
        <button type="button" onClick={() => window.print()} className="btn btn-red">
          Print or save as PDF
        </button>
      </div>

      <header>
        <h1 className="display text-[clamp(2.6rem,7vw,4.2rem)] leading-[0.95] print:text-[30pt]">{profile.name}</h1>
        <p className="serif mt-2 text-[1.25rem] italic text-ink-2 print:text-[13pt]">{profile.role}</p>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[12.5px] text-ink-2 print:text-[9pt]">
          <EmailLine />
          {web.map((url) => (
            <a key={url} href={url} target="_blank" rel={EXTERNAL_REL} className="hover:text-ink">
              {bare(url)}
            </a>
          ))}
          <a href={SITE.url} className="hover:text-ink">
            {bare(SITE.url)}
          </a>
        </p>
        <p className="mt-5 max-w-2xl text-[15.5px] leading-relaxed text-ink print:text-[11pt]">{profile.tagline}</p>
      </header>

      <Block title="Education">
        {profile.education.map((e) => (
          <Item key={e.id} title={e.credential} where={e.school} when={e.dates}>
            {e.details && <Para>{e.details}</Para>}
          </Item>
        ))}
      </Block>

      <Block title="Research">
        {publications.map((p) => (
          <Item key={p.id} title={p.title} when={p.status}>
            <Para>{p.venue}</Para>
          </Item>
        ))}
      </Block>

      <Block title="Projects">
        {featured.map((p) => (
          <Item key={p.id} title={p.name} when={p.status}>
            <Para>{p.summary}</Para>
            {p.highlights && <Bullets items={p.highlights} />}
            <p className="mt-2 font-mono text-[11.5px] text-ink-3 print:text-[8.5pt]">{p.tech.join(" / ")}</p>
          </Item>
        ))}
        <div className="space-y-1.5 pt-1">
          {others.map((p) => (
            <p key={p.id} className="text-[14px] leading-snug text-ink-2 print:text-[10pt]">
              <span className="font-semibold text-ink">{p.name}.</span> {p.summary} <span className="font-mono text-[11.5px] text-ink-3 print:text-[8.5pt]">{p.tech.join(" / ")}</span>
            </p>
          ))}
        </div>
      </Block>

      <Block title="Experience">
        {profile.experience.map((x) => (
          <Item key={x.id} title={x.company} when={x.dates}>
            <Para>{x.role}</Para>
            <Bullets items={x.bullets} />
          </Item>
        ))}
      </Block>

      <div className="grid gap-x-10 sm:grid-cols-2 print:grid-cols-2">
        <Block title="Skills">
          <dl className="space-y-2">
            {profile.skills.map((g) => (
              <div key={g.category}>
                <dt className="text-[13.5px] font-semibold text-ink print:text-[10pt]">{g.category}</dt>
                <dd className="text-[14px] leading-snug text-ink-2 print:text-[10pt]">{g.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Block>
        <Block title="Honours">
          <ul className="space-y-2">
            {profile.honors.map((h) => (
              <li key={h.text} className="text-[14px] leading-snug text-ink-2 print:text-[10pt]">
                {h.text}
              </li>
            ))}
          </ul>
        </Block>
      </div>

      <p className="mt-12 font-mono text-[11.5px] text-ink-3 print:mt-6 print:text-[8pt]">
        The latest version of this CV is always at {bare(SITE.url)}/cv
      </p>
    </div>
  );
}
