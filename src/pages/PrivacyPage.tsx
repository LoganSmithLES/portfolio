/**
 * /privacy — what this site does (and doesn't) do with visitor data, a live
 * check so visitors can see it for themselves, the formal policy (who runs
 * the site, cookies, emails, your rights and deletion, children, mailing
 * lists), and the credits: everyone whose work the site uses, builds on, or
 * nods to (content/credits.ts). /privacy#cookies is the cookie policy.
 *
 * Keep this page TRUE: if a tracker, embed, form or external script is ever
 * added to the site, update this page first.
 */
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { EXTERNAL_REL, safeHref } from "../lib/safety";
import { EmailLink } from "../components/site/CopyEmail";
import { usePageTitle } from "../lib/usePageTitle";
import { Arrow, PageTitle, Reveal } from "../components/site/ui";
import { ASSETS, HOMAGES, METHODS, SOFTWARE, TYPEFACES, type Credit } from "../content/credits";

const NO_LIST = [
  ["No cookies", "Nothing is stored in your browser. Even the light/dark switch and the secrets you find only last until you reload."],
  ["No analytics", "No Google Analytics, no pixels, no heatmaps, no visitor counters. I genuinely don't know who visits."],
  ["No third-party requests", "Fonts, images and scripts are all served from this site. Your browser doesn't contact Google, a CDN, Steam, a space-tracking API or an ad network to show you any page."],
  ["No forms, no accounts", "There's nothing to sign up for and nowhere to type personal information. Contact is a plain email link that opens your own mail app."],
  ["No referrer leaks", "When you click a link to another site, your browser is told not to send which page you came from."],
] as const;

/** Change this whenever the policy below changes. */
const POLICY_UPDATED = "2026-11-23";

/**
 * The formal part, kept short and true. Each row has an id so it can be
 * linked to directly (the footer links /privacy#cookies as the cookie policy).
 */
const POLICY: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "who",
    title: "Who runs this site",
    body: (
      <p>
        Me, Logan Smith, as a personal portfolio. It isn't a business, and nothing is sold on it. For anything on this page,
        email me: <EmailLink />.
      </p>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <>
        <p>
          None. And nothing that does the same job either: no local or session storage, no IndexedDB, no tracking pixels,
          no fingerprinting. The check above reads this live from your browser.
        </p>
        <p>
          UK law (PECR and UK GDPR) only asks a site to get your consent before it stores or reads something on your device
          that it doesn't strictly need. There's nothing to consent to, which is why there's no cookie banner. If that ever
          changes, this section changes first, and the site will ask before storing anything.
        </p>
      </>
    ),
  },
  {
    id: "email",
    title: "If you email me",
    body: (
      <p>
        I get your email address, your name if your mail app sends it, and whatever you write. I use it only to reply. It
        doesn't go on any list and isn't shared with anyone. It stays in my inbox while the conversation is useful, and I'll
        delete it whenever you ask. My reason for keeping it (the legal basis) is legitimate interests: being able to reply.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your rights, and deleting your data",
    body: (
      <p>
        You can ask what I hold about you, and ask me to correct or delete it. Because the site itself stores nothing, in
        practice that only covers emails you've sent me: email me and I'll delete them and confirm. If you're unhappy with
        how I've handled your information, you can complain to the{" "}
        <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel={EXTERNAL_REL} className="link text-ink">
          Information Commissioner's Office
        </a>
        .
      </p>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        The site is fine for any age. It collects nothing from anyone, children included, so there's no age check (an age check
        would itself mean collecting information). The shop and donation services it links to set their own age rules.
      </p>
    ),
  },
  {
    id: "mailing-list",
    title: "Mailing lists",
    body: (
      <p>
        There isn't one, so there's nothing to unsubscribe from and I'll never email you unless you emailed me first. The RSS
        feed is something your feed reader fetches; remove it there to stop.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes",
    body: (
      <p>
        If anything here changes, this page is updated first and the date above moves. The <Link to="/terms" className="link text-ink">terms of use</Link>{" "}
        cover everything that isn't about your data.
      </p>
    ),
  },
];

const formatDate = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

interface Check {
  cookies: number;
  stored: number;
  requests: number;
  elsewhere: string[];
}

/** Counts, from inside your own browser, what this page has actually done. */
function measure(): Check {
  const entries = performance.getEntriesByType("resource");
  const elsewhere = new Set<string>();
  for (const entry of entries) {
    try {
      const url = new URL(entry.name);
      if ((url.protocol === "https:" || url.protocol === "http:") && url.origin !== window.location.origin) elsewhere.add(url.host);
    } catch {
      /* not a URL we can read; ignore */
    }
  }
  let stored = 0;
  try {
    stored = window.localStorage.length + window.sessionStorage.length;
  } catch {
    /* storage blocked entirely: still nothing stored */
  }
  return { cookies: document.cookie ? document.cookie.split(";").length : 0, stored, requests: entries.length, elsewhere: [...elsewhere] };
}

function LiveCheck() {
  const [check, setCheck] = useState<Check | null>(null);
  useEffect(() => {
    const run = () => setCheck(measure());
    run();
    const timer = setInterval(run, 2000);
    return () => clearInterval(timer);
  }, []);
  if (!check) return null;

  const clean = check.cookies === 0 && check.stored === 0 && check.elsewhere.length === 0;
  const rows: [number, string][] = [
    [check.cookies, "cookies set"],
    [check.stored, "items in browser storage"],
    [check.elsewhere.length, "other sites contacted"],
    [check.requests, "files loaded, all from this site"],
  ];
  return (
    <section aria-labelledby="live-check" className="mt-20">
      <h2 id="live-check" className="serif text-[1.5rem] italic text-ink-2">
        Don't take my word for it
      </h2>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-3">
        These numbers are read live from your own browser, for this visit, every two seconds. Your browser's developer tools
        (Network and Storage tabs) will show you the same thing.
      </p>
      <dl className="mt-6 grid grid-cols-2 gap-x-10 gap-y-8 lg:grid-cols-4">
        {rows.map(([value, label], i) => (
          <div key={label} className="border-t border-rule pt-4">
            <dd className={`display text-[clamp(2.4rem,5vw,3.6rem)] leading-none tabular-nums ${i < 3 ? (value === 0 ? "text-green" : "text-red") : "text-ink"}`}>{value}</dd>
            <dt className="mt-2 text-[14px] text-ink-2">{label}</dt>
          </div>
        ))}
      </dl>
      {!clean && (
        <p className="mt-5 text-[14px] leading-relaxed text-red">
          That should all be zero. {check.elsewhere.length > 0 && `Contacted: ${check.elsewhere.join(", ")}. `}A browser extension can cause this;
          if not, please tell me.
        </p>
      )}
    </section>
  );
}

function CreditList({ title, intro, items }: { title: string; intro?: string; items: Credit[] }) {
  return (
    <section className="mt-16">
      <h3 className="display text-[1.5rem] leading-tight">{title}</h3>
      {intro && <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-ink-3">{intro}</p>}
      <ul className="mt-4 border-b border-rule">
        {items.map((c) => {
          const href = safeHref(c.href);
          return (
            <li key={c.what} className="grid gap-x-8 gap-y-1 border-t border-rule py-3.5 text-[14.5px] md:grid-cols-[1fr_1.5fr_auto]">
              <span className="text-ink">{c.what}</span>
              <span className="text-ink-2">
                {href ? (
                  <a href={href} target="_blank" rel={EXTERNAL_REL} className="link">
                    {c.who}
                  </a>
                ) : (
                  c.who
                )}
              </span>
              <span className="font-mono text-[12px] text-ink-3 md:text-right">{[c.where, c.licence].filter(Boolean).join(" / ")}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function PrivacyPage() {
  usePageTitle("Privacy & credits");

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-10 sm:py-20">
      <PageTitle
        title="You stay anonymous"
        kicker="This site doesn't ask for, collect, store or share any information about you. There's no cookie banner because there are no cookies."
      />

      <ol className="border-b border-rule md:grid md:grid-cols-2 md:gap-x-14">
        {NO_LIST.map(([title, body]) => (
          <li key={title} className="border-t border-rule py-6">
            <Reveal>
              <p className="display text-[1.25rem]">
                <span className="mr-3 text-green" aria-hidden="true">
                  ✓
                </span>
                {title}
              </p>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{body}</p>
            </Reveal>
          </li>
        ))}
      </ol>

      <LiveCheck />

      <section aria-labelledby="small-print" className="mt-20">
        <h2 id="small-print" className="serif text-[1.5rem] italic text-ink-2">
          The honest small print
        </h2>
        <div className="mt-4 max-w-3xl space-y-4 text-[15px] leading-relaxed text-ink-2">
          <p>
            The site is hosted on <strong className="font-semibold text-ink">GitHub Pages</strong>. Like any web server,
            GitHub sees your IP address when your browser requests a page, and may keep it in short-term logs for
            security. I don't have access to those logs. See{" "}
            <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel={EXTERNAL_REL} className="link text-ink">
              GitHub's privacy statement
            </a>
            .
          </p>
          <p>
            The <Link to="/live" className="link text-ink">live trackers</Link> are worked out in your browser from the clock and
            orbital mechanics. The space station's orbital elements are fetched when the site is built, on the build
            machine, and shipped with the page, so looking at where the station is tells nobody that you looked.
          </p>
          <p>
            The moon mission, its record player and game controllers run entirely in your browser. Nothing you do in
            them (score, position, the songs you play) leaves your device or survives closing the tab. The "Cite" buttons
            on the reading list copy text to your clipboard and do nothing else.
          </p>
          <p>
            Links to GitHub, LinkedIn, ORCID, doi.org, Steam, a shop or a donation page take you to those services,
            which have their own privacy policies. Nothing from them is embedded here, so they only hear from you if you
            click through. Buying or donating happens entirely on their sites: this one never sees payment details,
            and supporters are only listed by name if they ask to be.
          </p>
          <p>
            On the technical side: a strict Content-Security-Policy blocks any script that isn't part of the site and
            any connection to another server, links only ever point to https addresses, and the site refuses to run
            inside another website's frame.
          </p>
        </div>
      </section>

      <section aria-labelledby="policy" className="mt-20">
        <h2 id="policy" className="serif text-[1.5rem] italic text-ink-2">
          The policy, in full
        </h2>
        <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-ink-3">Last updated {formatDate(POLICY_UPDATED)}.</p>
        <dl className="mt-6 border-b border-rule">
          {POLICY.map(({ id, title, body }) => (
            <div key={id} id={id} className="grid scroll-mt-24 gap-x-10 gap-y-2 border-t border-rule py-6 md:grid-cols-[13rem_1fr]">
              <dt className="display text-[1.1rem] leading-snug">{title}</dt>
              <dd className="max-w-3xl space-y-3 text-[15px] leading-relaxed text-ink-2">{body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="credits" className="mt-24">
        <h2 id="credits" className="display text-[clamp(2.4rem,7vw,5rem)] leading-[0.92]">
          Credits
        </h2>
        <p className="serif mt-5 max-w-2xl text-[1.3rem] italic leading-snug text-ink-2">
          Very little here is mine alone. This is everyone whose work the site uses, builds on, or tips its hat to, from
          Kepler in 1609 to people still shipping code this week.
        </p>

        <CreditList title="Pictures and data" items={ASSETS} />
        <CreditList title="Mathematics and ideas" intro="Methods the site's own code is built on." items={METHODS} />
        <CreditList
          title="Tips of the hat"
          intro="Things the moon mission and the site's secrets nod to. All built from simple shapes and my own words; no film stills, music or artwork is reproduced."
          items={HOMAGES}
        />
        <CreditList title="Typefaces" intro="Self-hosted through Fontsource, so no font service sees you." items={TYPEFACES} />
        <CreditList title="Open-source software" intro="Bundled with the site; nothing is loaded from a CDN." items={SOFTWARE} />

        <div className="mt-10 max-w-3xl space-y-3 text-[13.5px] leading-relaxed text-ink-3">
          <p>
            NASA imagery and data are used under NASA's media guidelines; that doesn't imply NASA endorses this site. The
            papers on the <Link to="/research" className="link">reading list</Link> belong to their authors and publishers; the
            one-line summaries are my own words. The colour-reading sculpture on the work page is its artist's piece; my
            part was the vision and lighting control.
          </p>
          <p>
            The music on the moon's record player and all the sound effects are generated in your browser from scratch,
            so there's nothing to license. If you spot something that should be credited and isn't, please tell me and
            I'll fix it.
          </p>
        </div>
        <Link to="/" className="btn mt-12">
          <Arrow dir="left" /> Back to the start
        </Link>
      </section>
    </div>
  );
}
