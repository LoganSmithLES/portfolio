/**
 * Support, the home-page version: the pitch, where the money would go, and
 * the way through to /support. No payment code lives on this site; once a
 * provider is set up in profile.ts the button simply links out to it.
 */
import { Link } from "react-router-dom";
import { donation, supporters } from "../../content/profile";
import { EXTERNAL_REL, safeHref } from "../../lib/safety";
import { Arrow, Reveal, Section, SectionHeading } from "./ui";

export function DonateButton() {
  const href = donation.comingSoon ? null : safeHref(donation.url);
  return href ? (
    <a href={href} target="_blank" rel={EXTERNAL_REL} className="btn btn-red">
      Support via {donation.platformName} <Arrow dir="up-right" />
    </a>
  ) : (
    <span className="btn" aria-disabled="true">
      Donations open soon
    </span>
  );
}

export default function SupportBand() {
  return (
    <Section id="support">
      <SectionHeading title="Support" kicker={`${donation.headline}.`} />
      <div className="grid gap-14 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        <Reveal>
          <p className="serif text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.3] text-ink">{donation.blurb}</p>
          <div className="mt-9 flex flex-wrap gap-x-8 gap-y-4">
            <DonateButton />
            <Link to="/support" className="btn">
              How support works <Arrow />
            </Link>
          </div>
        </Reveal>
        <div>
          <p className="serif text-[1.3rem] italic text-ink-2">Where it goes</p>
          <ul className="mt-4 border-b border-rule">
            {donation.uses.map((u, i) => (
              <li key={u.label} className="border-t border-rule py-4">
                <Reveal delay={i * 0.07} className="grid grid-cols-[7.5rem_1fr] gap-4">
                  <span className="text-[15px] text-red">{u.label}</span>
                  <span className="text-[15px] leading-snug text-ink-2">{u.text}</span>
                </Reveal>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-mono text-[12px] text-ink-3">
            {supporters.length === 0 ? "No supporters yet. You could be the first." : `${supporters.length} supporters so far. Thank you.`}
          </p>
        </div>
      </div>
    </Section>
  );
}
