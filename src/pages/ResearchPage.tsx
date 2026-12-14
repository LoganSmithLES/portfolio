/**
 * /research — my own papers, then the reading list as a bibliography:
 * newest first, each with the journal, a one-line summary in my words, my
 * note where I have one, a DOI link and a Cite button that copies BibTeX.
 * The data (and how to add a paper) is in content/research.ts. The joke
 * paper is left off this list; it only turns up on the pile in /about.
 */
import { Link } from "react-router-dom";
import { publications, reading, shortAuthors, type Paper } from "../content/research";
import { EXTERNAL_REL, safeHref } from "../lib/safety";
import { usePageTitle } from "../lib/usePageTitle";
import { Arrow, PageTitle, Reveal } from "../components/site/ui";
import { CiteButton, doiUrl, venueLine } from "../components/site/Papers";

function Entry({ paper }: { paper: Paper }) {
  const link = paper.href ? null : paper.doi ? doiUrl(paper.doi) : null;
  const title = <span className="transition-colors group-hover:text-red">{paper.title}</span>;
  return (
    <article className="grid gap-x-10 gap-y-2 border-t border-rule py-8 md:grid-cols-[5rem_1fr]">
      <p className="font-mono text-[13px] text-ink-3 md:pt-1">{paper.year}</p>
      <div className="min-w-0">
        <h3 className="display text-[clamp(1.2rem,2vw,1.55rem)] leading-[1.15]">
          {link ? (
            <a href={link} target="_blank" rel={EXTERNAL_REL} className="group">
              {title}
            </a>
          ) : paper.href ? (
            <Link to={paper.href} className="group">
              {title}
            </Link>
          ) : (
            paper.title
          )}
        </h3>
        <p className="mt-2 text-[14.5px] text-ink-2">
          {shortAuthors(paper.authors)}
          <span className="mx-2 text-ink-3">/</span>
          <span className="serif italic">{venueLine(paper)}</span>
          {paper.openAccess && <span className="ml-3 font-mono text-[11.5px] text-green">open access</span>}
        </p>
        <p className="mt-3 max-w-3xl text-[15.5px] leading-relaxed text-ink">{paper.gist}</p>
        {paper.note && <p className="serif mt-2 max-w-3xl text-[16px] italic leading-snug text-ink-2">{paper.note}</p>}
        <div className="mt-4 flex flex-wrap items-start gap-x-7 gap-y-3">
          {link && (
            <a href={link} target="_blank" rel={EXTERNAL_REL} className="btn text-[14px]">
              DOI <Arrow dir="up-right" />
            </a>
          )}
          {paper.href && (
            <Link to={paper.href} className="btn text-[14px]">
              Replicate the experiment <Arrow />
            </Link>
          )}
          <CiteButton paper={paper} />
        </div>
      </div>
    </article>
  );
}

export default function ResearchPage() {
  usePageTitle("Research");
  const real = reading.filter((p) => !p.joke);
  const topics = [...new Set(real.map((p) => p.topic))];

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-10 sm:py-20">
      <PageTitle
        title="Research"
        kicker="What I've written, and what I've been reading. Summaries and notes are mine; the papers belong to their authors."
      />

      <section aria-labelledby="mine">
        <h2 id="mine" className="serif text-[1.5rem] italic text-ink-2">
          My work
        </h2>
        <ul className="mt-4 border-b border-rule">
          {publications.map((pub) => (
            <li key={pub.id} className="grid gap-x-10 gap-y-2 border-t border-rule py-8 md:grid-cols-[5rem_1fr]">
              <p className="font-mono text-[13px] text-red md:pt-1.5">{pub.status}</p>
              <Reveal>
                <h3 className="display text-[clamp(1.5rem,2.8vw,2.2rem)] leading-[1.1]">{pub.title}</h3>
                <p className="serif mt-2 text-[16px] italic text-ink-2">{pub.venue}</p>
                <p className="mt-3 max-w-3xl text-[15.5px] leading-relaxed text-ink">{pub.summary}</p>
                <div className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
                  {pub.links.map((l) => {
                    const href = safeHref(l.url);
                    return href ? (
                      <a key={l.label} href={href} target="_blank" rel={EXTERNAL_REL} className="btn text-[14px]">
                        {l.label} <Arrow dir="up-right" />
                      </a>
                    ) : null;
                  })}
                  <Link to="/#projects" className="btn text-[14px]">
                    The project <Arrow />
                  </Link>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="reading-list" className="mt-24">
        <h2 id="reading-list" className="serif text-[1.5rem] italic text-ink-2">
          Reading list
        </h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-3">
          {real.length} papers, newest first. {topics.length === 1 ? `All on ${topics[0].toLowerCase()} for now, from my MSc.` : ""} Links
          go to doi.org, which forwards you to the publisher.
        </p>
        <div className="mt-6 border-b border-rule">
          {real.map((p) => (
            <Reveal key={p.id}>
              <Entry paper={p} />
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
