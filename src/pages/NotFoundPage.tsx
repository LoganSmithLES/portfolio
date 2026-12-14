/**
 * 404: lost in space. The pixel astronaut drifts and tumbles slowly in the
 * middle of the page. Landing here counts as finding a secret ("lost").
 */
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { usePageTitle } from "../lib/usePageTitle";
import { useSecrets } from "../lib/secrets";
import { Arrow } from "../components/site/ui";
import { Astronaut } from "../components/site/glyphs";

export default function NotFoundPage() {
  usePageTitle("Lost in space");
  const find = useSecrets((s) => s.find);
  const reduce = useReducedMotion();
  useEffect(() => find("lost", "You found the edge of the map."), [find]);

  return (
    <div className="relative mx-auto max-w-7xl overflow-hidden px-5 py-20 sm:px-10 sm:py-28">
      <div className="starfield pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="relative grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="font-mono text-[13px] text-red">Error 404</p>
          <h1 className="display mt-4 text-[clamp(3rem,9vw,7rem)] leading-[0.9]">Lost in space.</h1>
          <p className="serif mt-6 max-w-lg text-[1.35rem] italic leading-snug text-ink-2">
            This page drifted out of orbit, or never launched. The link may be old or mistyped.
          </p>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
            <Link to="/" className="btn">
              <Arrow dir="left" /> Back to the start
            </Link>
            <Link to="/mission" className="btn btn-red">
              Or go to the moon <Arrow />
            </Link>
          </div>
        </div>
        <motion.div
          className="mx-auto text-ink"
          aria-hidden="true"
          animate={reduce ? undefined : { rotate: [0, 360], y: [0, -24, 0, 18, 0], x: [0, 14, 0, -12, 0] }}
          transition={{ rotate: { duration: 28, repeat: Infinity, ease: "linear" }, y: { duration: 9, repeat: Infinity, ease: "easeInOut" }, x: { duration: 13, repeat: Infinity, ease: "easeInOut" } }}
        >
          <Astronaut className="h-40 w-32 sm:h-52 sm:w-44" />
        </motion.div>
      </div>
    </div>
  );
}
