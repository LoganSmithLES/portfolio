/**
 * /support — the donations page. There's no payment code on this site:
 * when a provider is chosen (Ko-fi, Buy Me a Coffee, GitHub Sponsors,
 * PayPal.me...) its https link goes in profile.ts → donation, and the button
 * becomes a plain link out. Payment then happens entirely on that site.
 */
import { Link } from "react-router-dom";
import { donation, supporters } from "../content/profile";
import { EXTERNAL_REL, openEmail } from "../lib/safety";
import { usePageTitle } from "../lib/usePageTitle";
import { Arrow, PageTitle, Reveal } from "../components/site/ui";
import { DonateButton } from "../components/site/SupportBand";
import { SITE } from "../site.config";

const HOW = [
  ["You click", "The support button takes you to the payment provider's own website."],
  ["They handle it", "Card details, receipts and refunds stay with that provider. This site never sees any of it and stores nothing about you."],
  ["Optional credit", "If you'd like your first name or handle in the supporters list, tell me and I'll add it by hand. Nothing is listed without permission."],
];

const FREE = [
  { label: "Read and share a post", href: "/blog", internal: true },
  { label: "Star a repo on GitHub", href: SITE.github, internal: false },
  { label: "Play the moon and tell me what broke", href: "/mission", internal: true },
];

function Heading({ children }: { children: string }) {
  return <h2 className="serif text-[1.5rem] italic text-ink-2">{children}</h2>;
}

export default function SupportPage() {
  usePageTitle("Support");

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-10 sm:py-20">
      <PageTitle title="Support" kicker={`${donation.headline}.`} />

      <div className="grid gap-14 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        <Reveal>
          <p className="serif text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.3] text-ink">{donation.blurb}</p>
          <div className="mt-9 flex flex-wrap gap-x-8 gap-y-4">
            <DonateButton />
            <button type="button" onClick={openEmail} className="btn btn-ghost">
              Ask a question <Arrow />
            </button>
          </div>
        </Reveal>
        <div>
          <Heading>Where it goes</Heading>
          <ul className="mt-4 border-b border-rule">
            {donation.uses.map((u) => (
              <li key={u.label} className="grid grid-cols-[7.5rem_1fr] gap-4 border-t border-rule py-4">
                <span className="text-[15px] text-red">{u.label}</span>
                <span className="text-[15px] leading-snug text-ink-2">{u.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="mt-24 grid gap-14 lg:grid-cols-2 lg:gap-20" aria-label="How it works and supporters">
        <Reveal>
          <Heading>How it works</Heading>
          <ol className="mt-4 border-b border-rule">
            {HOW.map(([title, body], i) => (
              <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-3 border-t border-rule py-5">
                <span className="font-mono text-[13px] text-red">{i + 1}</span>
                <div>
                  <p className="display text-[1.15rem]">{title}</p>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal>
          <Heading>Supporters</Heading>
          <div className="mt-4 border-b border-rule">
            {supporters.length === 0 ? (
              <p className="border-t border-rule py-5 text-[14.5px] leading-relaxed text-ink-2">
                No names yet. The first person to chip in gets the top line of this list (if they want it).
              </p>
            ) : (
              <ol>
                {supporters.map((s) => (
                  <li key={s.name} className="flex items-baseline border-t border-rule py-3 text-[15px]">
                    <span className="text-ink">{s.name}</span>
                    {s.note && (
                      <>
                        <span className="leader" aria-hidden="true" />
                        <span className="text-ink-3">{s.note}</span>
                      </>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="mt-14">
            <Heading>Free ways to help</Heading>
          </div>
          <ul className="mt-4 border-b border-rule">
            {FREE.map((f) => {
              const cls = "group flex items-baseline justify-between border-t border-rule py-4 text-[15px] text-ink";
              const inner = (
                <>
                  <span className="transition-[transform,color] duration-300 group-hover:translate-x-2 group-hover:text-red">{f.label}</span>
                  <span className="text-ink-2">
                    <Arrow dir={f.internal ? "right" : "up-right"} />
                  </span>
                </>
              );
              return (
                <li key={f.label}>
                  {f.internal ? (
                    <Link to={f.href} className={cls}>
                      {inner}
                    </Link>
                  ) : (
                    <a href={f.href} target="_blank" rel={EXTERNAL_REL} className={cls}>
                      {inner}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </Reveal>
      </section>
    </div>
  );
}
