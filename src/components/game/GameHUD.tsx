/**
 * 2D overlay for the mission: progress counters, the navigation globe, mute,
 * controls help, toast banners and the pop-up card for transmissions/easter
 * eggs. Card dismisses with the button, a click outside, or Escape.
 *
 * It also runs the mission's arc: a nudge when one of the two hunts is
 * finished, and the mission-complete card (time on the surface, distance,
 * hoop shots) once every transmission and every easter egg has been found.
 *
 * Styled like the rest of the site's "drawing set": square hairline boxes,
 * mono annotations, red for alerts and blue for data.
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAppStore, totalEggs, totalTransmissions } from "../../state/store";
import ModeToggleButton from "../ModeToggleButton";
import NavGlobe from "./NavGlobe";
import { isMuted, setMuted } from "./sfx";
import { world } from "./shared";

const KEYS: [string, string][] = [
  ["WASD / arrows", "walk"],
  ["Shift (hold)", "run"],
  ["Space", "jump"],
  ["Drag · scroll", "look · zoom"],
  ["E", "interact"],
  ["F", "grab / throw rock"],
  ["Q (hold)", "laser"],
  ["R", "drive / exit rover"],
  ["L", "helmet lamp"],
  ["Gamepad", "sticks, A / X / B / Y, RT"],
];

function Toast() {
  const toast = useAppStore((s) => s.toast);
  const clearToast = useAppStore((s) => s.clearToast);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => clearToast(toast.id), 3200);
    return () => clearTimeout(timer);
  }, [toast, clearToast]);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          className="hud-box label pointer-events-none fixed left-1/2 top-20 z-40 max-w-[90vw] -translate-x-1/2 px-4 py-2.5 text-center text-[11px] text-ink sm:top-24"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
        >
          <span className="mr-2 text-red">■</span>
          {toast.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Counter({ label, value, total, tone }: { label: string; value: number; total?: number; tone: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ink-3">{label}</dt>
      <dd className={`text-right ${tone}`}>
        {String(value).padStart(2, "0")}
        {total !== undefined && <span className="text-ink-3">/{String(total).padStart(2, "0")}</span>}
      </dd>
    </div>
  );
}

export default function GameHUD({ touch }: { touch: boolean }) {
  const collected = useAppStore((s) => s.collected.size);
  const eggs = useAppStore((s) => s.eggsFound.size);
  const hits = useAppStore((s) => s.targetHits);
  const driving = useAppStore((s) => s.driving);
  const message = useAppStore((s) => s.message);
  const clearMessage = useAppStore((s) => s.clearMessage);
  const [muted, setMutedState] = useState(isMuted());
  const [helpOpen, setHelpOpen] = useState(!touch);

  useEffect(() => {
    if (!message) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && clearMessage();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [message, clearMessage]);

  // The ending, and a nudge when one hunt is done. Both wait until no card is open.
  const complete = collected === totalTransmissions && eggs === totalEggs;
  const nudged = useRef({ data: false, eggs: false });
  useEffect(() => {
    if (message) return;
    const state = useAppStore.getState();
    if (complete) {
      if (!state.completeShown) state.showComplete(world.odometer);
      return;
    }
    if (collected === totalTransmissions && !nudged.current.data) {
      nudged.current.data = true;
      state.pushToast(`All ${totalTransmissions} transmissions recovered. ${totalEggs - eggs} easter egg${totalEggs - eggs === 1 ? "" : "s"} still out there`);
    } else if (eggs === totalEggs && !nudged.current.eggs) {
      nudged.current.eggs = true;
      state.pushToast(`Every easter egg found. ${totalTransmissions - collected} transmission${totalTransmissions - collected === 1 ? "" : "s"} to go`);
    }
  }, [complete, collected, eggs, message]);

  const toggleMute = () => {
    setMuted(!muted);
    setMutedState(!muted);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 text-ink">
      <div className="flex items-start justify-between gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-6">
        <div className="hud-box pointer-events-auto min-w-[10.5rem] px-3.5 py-3 sm:min-w-[12rem]">
          <p className="label flex items-center gap-2 text-[10px] text-ink-2">
            <span className={`lamp lamp-blink ${driving ? "text-amber" : "text-green"}`} />
            {driving ? "Rover active" : "EVA in progress"}
          </p>
          <dl className="mt-2.5 space-y-0.5 font-mono text-[11px] sm:text-xs">
            <Counter label="Data modules" value={collected} total={totalTransmissions} tone="text-blue" />
            <Counter label="Easter eggs" value={eggs} total={totalEggs} tone="text-[#d9b876]" />
            <Counter label="Hoop shots" value={hits} tone="text-red" />
          </dl>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="pointer-events-auto flex items-center gap-2">
            <button type="button" onClick={toggleMute} className="hud-btn hud-box" aria-pressed={muted}>
              {muted ? "Sound off" : "Sound on"}
            </button>
            <ModeToggleButton compact />
          </div>
          {touch && <NavGlobe compact />}
        </div>
      </div>

      {!touch && (
        <>
          <div className="pointer-events-auto absolute bottom-4 left-4 sm:bottom-6 sm:left-6">
            {helpOpen ? (
              <div className="hud-box px-4 py-3 text-[11px] text-ink-2">
                <div className="mb-2 flex items-center justify-between gap-6">
                  <span className="label text-[10px] text-ink">Controls</span>
                  <button type="button" onClick={() => setHelpOpen(false)} className="label text-[10px] text-ink-3 hover:text-red">
                    Hide
                  </button>
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5">
                  {KEYS.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="font-mono text-blue">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : (
              <button type="button" onClick={() => setHelpOpen(true)} className="hud-btn hud-box">
                Controls ?
              </button>
            )}
          </div>
          <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6">
            <NavGlobe compact={false} />
          </div>
        </>
      )}

      <Toast />

      <AnimatePresence>
        {message && (
          <motion.div
            className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-bg/70 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={clearMessage}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="mission-card-title"
              className="hud-box crop max-w-md bg-bg p-6 sm:p-7"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
            >
              <p className="label flex items-center gap-2 text-[10px] text-red">
                <span className="lamp" /> {message.kicker}
              </p>
              <h3 id="mission-card-title" className="display mt-3 text-xl leading-tight text-ink">
                {message.title}
              </h3>
              <p className="serif mt-3 text-[1.05rem] leading-relaxed text-ink-2">{message.body}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
                <button type="button" autoFocus onClick={clearMessage} className="btn">
                  {message.final ? "Keep exploring" : "Acknowledge"} <span className="arrow">→</span>
                </button>
                {message.final && (
                  <Link to="/" onClick={clearMessage} className="btn btn-red">
                    Back to the site <span className="arrow">→</span>
                  </Link>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
