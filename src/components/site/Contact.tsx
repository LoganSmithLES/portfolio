/**
 * Contact. A giant "Say hello" slides across the screen as you scroll past,
 * then the links. There's deliberately no contact form: forms need a server
 * or a third-party processor, and that would mean collecting visitor data.
 * Email opens your own mail app; the address is only assembled when clicked.
 */
import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { profile } from "../../content/profile";
import { EXTERNAL_REL, openEmail, safeHref } from "../../lib/safety";
import { Arrow, Reveal } from "./ui";
import CopyEmail from "./CopyEmail";

const HANDLES: Record<string, string> = {
  Email: "opens your mail app",
  GitHub: "code and experiments",
  LinkedIn: "the formal version",
  ORCID: "research record",
};

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], still ? ["0%", "0%"] : ["22%", "-28%"]);

  return (
    <section ref={ref} id="contact" className="relative scroll-mt-16 overflow-x-clip py-24 sm:py-32" aria-labelledby="contact-title">
      <h2 id="contact-title" className="sr-only">
        Contact
      </h2>
      <motion.p style={{ x }} className="display whitespace-nowrap px-5 text-[clamp(4.5rem,17vw,15rem)] leading-[0.9]" aria-hidden="true">
        Say hello<span className="text-red">.</span>
      </motion.p>

      <div className="mx-auto mt-14 grid max-w-7xl gap-14 px-5 sm:mt-20 sm:px-10 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <Reveal>
          <p className="serif text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.3] text-ink">
            I'm open to research collaborations, internships, or a good conversation about robots, games or rockets.
          </p>
          <p className="mt-6 max-w-md text-[14px] leading-relaxed text-ink-3">
            There's no contact form on purpose, so nothing about you gets collected here. Email opens your own mail app.
          </p>
          <div className="mt-6 flex flex-wrap items-baseline gap-x-7 gap-y-3">
            <CopyEmail />
            <Link to="/cv" className="btn btn-ghost text-[14px]">
              CV <Arrow />
            </Link>
          </div>
        </Reveal>
        <ul className="border-b border-rule">
          {profile.links.map((link, i) => {
            const row = (
              <>
                <span className="display text-[1.7rem] leading-none transition-[transform,color] duration-300 group-hover:translate-x-2 group-hover:text-red sm:text-[2rem]">
                  {link.label}
                </span>
                <span className="flex items-baseline gap-3 text-[14px] text-ink-3">
                  <span className="hidden sm:inline">{HANDLES[link.label] ?? ""}</span>
                  <span className="text-ink-2 transition-transform duration-300 group-hover:translate-x-1">
                    <Arrow dir={link.url ? "up-right" : "right"} />
                  </span>
                </span>
              </>
            );
            const cls = "group flex w-full items-baseline justify-between gap-6 border-t border-rule py-5 text-left";
            const href = link.url ? safeHref(link.url) : null;
            if (link.url && !href) return null;
            return (
              <li key={link.label}>
                <Reveal delay={i * 0.06}>
                  {href ? (
                    <a href={href} target="_blank" rel={EXTERNAL_REL} className={cls}>
                      {row}
                    </a>
                  ) : (
                    <button type="button" onClick={openEmail} className={cls}>
                      {row}
                    </button>
                  )}
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
