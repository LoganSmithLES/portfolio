/**
 * Research on the home page: my own papers (from content/research.ts) as
 * plain rows, a way through to the full /research page, then the latest
 * notes from the blog underneath.
 */
import { Link } from "react-router-dom";
import { publications, reading } from "../../content/research";
import { EXTERNAL_REL, safeHref } from "../../lib/safety";
import { Arrow, Reveal, Section, SectionHeading } from "./ui";
import LatestNotes from "./LatestNotes";

export default function Research() {
  const papers = reading.filter((p) => !p.joke).length;

  return (
    <Section id="research">
      <SectionHeading title="Research" kicker="Social robotics for my BEng. Biohybrid robots, the kind moved by living muscle, for my MSc." />

      <ul className="border-b border-rule">
        {publications.map((pub) => (
          <li key={pub.id}>
            <Reveal className="grid gap-x-10 gap-y-2 border-t border-rule py-8 md:grid-cols-[9rem_1fr]">
              <p className="font-mono text-[12px] text-red md:pt-2">{pub.status}</p>
              <div>
                <h3 className="display text-[clamp(1.45rem,2.6vw,2.15rem)] leading-[1.08]">{pub.title}</h3>
                <p className="serif mt-2 text-[16px] italic text-ink-2">{pub.venue}</p>
                <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-2">{pub.summary}</p>
                <div className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
                  {pub.links.map((l) => {
                    const href = safeHref(l.url);
                    return href ? (
                      <a key={l.label} href={href} target="_blank" rel={EXTERNAL_REL} className="btn text-[14px]">
                        {l.label} <Arrow dir="up-right" />
                      </a>
                    ) : null;
                  })}
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
      <Link to="/research" className="btn mt-8">
        Publications and a {papers}-paper reading list <Arrow />
      </Link>

      <div className="mt-24">
        <LatestNotes />
      </div>
    </Section>
  );
}
