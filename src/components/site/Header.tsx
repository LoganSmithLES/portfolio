/**
 * Top bar: name, section links, the light/dark switch, GitHub/LinkedIn and
 * the way to the moon. It slides out of the way while you scroll down and
 * comes back as soon as you scroll up (or tab into it), and a thin red line
 * along its bottom edge shows how far down the page you are. On phones the
 * links drop to a second, sideways-scrolling row.
 */
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { profile } from "../../content/profile";
import { shop } from "../../content/shop";
import { SITE } from "../../site.config";
import { EXTERNAL_REL } from "../../lib/safety";
import { GitHubIcon, LinkedInIcon, Monogram } from "./icons";
import ModeToggleButton from "../ModeToggleButton";
import ThemeSwitch from "./ThemeSwitch";

// The live trackers, support and privacy pages are in the footer.
const NAV = [
  { to: "/#projects", label: "Work" },
  { to: "/#experience", label: "Experience" },
  { to: "/research", label: "Research" },
  { to: "/blog", label: "Notes" },
  { to: "/games", label: "Games" },
  { to: "/about", label: "About" },
  ...(shop.open ? [{ to: "/shop", label: "Shop" }] : []),
  { to: "/cv", label: "CV" },
  { to: "/#contact", label: "Contact" },
];

export default function Header() {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.001 });
  const reduce = useReducedMotion();
  const [hidden, setHidden] = useState(false);
  const [raised, setRaised] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setHidden(y > previous && y > 200);
    setRaised(y > 8);
  });

  return (
    <motion.header
      className={`sticky top-0 z-40 transition-[background-color,backdrop-filter] duration-300 print:hidden ${raised ? "bg-bg/88 backdrop-blur-md" : "bg-bg/0"}`}
      animate={{ y: hidden && !reduce ? "-100%" : "0%" }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      onFocusCapture={() => setHidden(false)}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-1 px-5 pt-3 pb-2 sm:gap-x-7 sm:px-10 lg:py-4">
        <Link to="/" className="group flex items-center gap-3" aria-label={`${profile.name}, home`}>
          <Monogram className="h-8 w-8 text-ink transition-transform duration-500 group-hover:rotate-90" />
          <span className="display text-[1.02rem] leading-none">{profile.name}</span>
        </Link>

        <nav
          aria-label="Main"
          className="order-3 -mx-5 flex w-[calc(100%+2.5rem)] gap-6 overflow-x-auto [scrollbar-width:none] px-5 py-2 lg:order-none lg:mx-0 lg:ml-auto lg:w-auto lg:p-0"
        >
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `shrink-0 text-[14.5px] transition-colors ${
                  isActive && !item.to.includes("#")
                    ? "text-ink underline decoration-red decoration-2 underline-offset-[6px]"
                    : "text-ink-2 hover:text-ink"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4 lg:ml-0">
          <ThemeSwitch />
          {/* Phones: these live in the hero and footer, so the bar stays one row. */}
          <a href={SITE.github} target="_blank" rel={EXTERNAL_REL} className="hidden text-ink-2 transition-colors hover:text-ink sm:block">
            <GitHubIcon className="h-[18px] w-[18px]" title="GitHub" />
          </a>
          <a href={SITE.linkedin} target="_blank" rel={EXTERNAL_REL} className="hidden text-ink-2 transition-colors hover:text-ink sm:block">
            <LinkedInIcon className="h-[18px] w-[18px]" title="LinkedIn" />
          </a>
          <ModeToggleButton compact />
        </div>
      </div>
      <motion.div className="h-px origin-left bg-red" style={{ scaleX: progress }} aria-hidden="true" />
    </motion.header>
  );
}
