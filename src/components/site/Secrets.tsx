/**
 * Site-wide easter-egg machinery, mounted once in the shell:
 *  - the toast that announces a found secret (bottom left, polite live region);
 *  - the Konami code listener. Entering it sends the pixel astronaut walking
 *    across the bottom of the screen to plant a flag;
 *  - typing 1202, the program alarm Apollo 11's guidance computer raised
 *    during the landing (its software shed the overload and kept flying).
 * Nothing here is stored; see lib/secrets.ts.
 */
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useSecrets } from "../../lib/secrets";
import { Astronaut } from "./glyphs";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "KeyB", "KeyA"];

function Toast() {
  const toast = useSecrets((s) => s.toast);
  const clear = useSecrets((s) => s.clearToast);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => clear(toast.id), 4200);
    return () => clearTimeout(timer);
  }, [toast, clear]);

  return (
    <div className="pointer-events-none fixed bottom-5 left-5 z-50 max-w-[calc(100vw-2.5rem)] print:hidden" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.p
            key={toast.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="bg-ink px-4 py-3 text-[14px] leading-snug text-bg"
          >
            <span className="mr-2 text-red">✦</span>
            {toast.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The astronaut's walk: in from the left, a flag at the middle, off to the right. */
function FlagWalk({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-24 overflow-hidden text-ink" aria-hidden="true">
      <motion.div
        className="absolute bottom-3 h-14 w-12 text-ink"
        initial={{ left: "-60px" }}
        animate={{ left: "calc(100% + 60px)" }}
        transition={{ duration: reduce ? 0.01 : 7, ease: "linear" }}
        onAnimationComplete={onDone}
      >
        <Astronaut className="h-14 w-12" />
      </motion.div>
      <motion.svg
        viewBox="0 0 30 48"
        className="absolute bottom-3 left-1/2 h-12 w-8"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduce ? 0 : 3.4, duration: 0.4 }}
      >
        <line x1="3" y1="2" x2="3" y2="48" stroke="currentColor" strokeWidth="2" />
        <rect x="4" y="2" width="22" height="14" fill="var(--color-red)" />
      </motion.svg>
    </div>
  );
}

export default function Secrets() {
  const find = useSecrets((s) => s.find);
  const [walking, setWalking] = useState(false);

  useEffect(() => {
    let step = 0;
    let typed = "";
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      typed = (typed + (e.key.length === 1 ? e.key : " ")).slice(-4);
      if (typed === "1202") {
        typed = "";
        find("alarm", "1202 program alarm. We're go on that alarm.");
      }
      step = e.code === KONAMI[step] ? step + 1 : e.code === KONAMI[0] ? 1 : 0;
      if (step === KONAMI.length) {
        step = 0;
        setWalking(true);
        find("konami", "Cheat code accepted. One small step.");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [find]);

  return (
    <>
      <Toast />
      {walking && <FlagWalk onDone={() => setTimeout(() => setWalking(false), 1500)} />}
    </>
  );
}
