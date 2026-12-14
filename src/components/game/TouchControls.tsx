/**
 * On-screen controls for touch devices: a virtual joystick (bottom-left) and
 * action buttons (bottom-right). They write into the same input bus as the
 * keyboard (input.ts), so the game code doesn't care which you use.
 *
 * Pointer capture keeps each finger bound to the control it started on, and
 * touch-action:none stops the browser scrolling or zooming mid-drive.
 * Dragging anywhere else on the screen still orbits the camera.
 */
import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { emitAction, held, stick, type Action } from "./input";
import { useAppStore } from "../../state/store";

const RADIUS = 46;

/** Keep later moves bound to this element; some browsers throw for odd pointer ids, which must not break the control. */
function capture(e: ReactPointerEvent<HTMLElement>) {
  try {
    e.currentTarget.setPointerCapture(e.pointerId);
  } catch {
    /* non-fatal */
  }
}

function Joystick() {
  const origin = useRef<{ x: number; y: number } | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const move = (e: ReactPointerEvent) => {
    if (!origin.current) return;
    let dx = e.clientX - origin.current.x;
    let dy = e.clientY - origin.current.y;
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS;
      dy = (dy / len) * RADIUS;
    }
    stick.x = dx / RADIUS;
    stick.y = -dy / RADIUS; // screen up = forward
    setKnob({ x: dx, y: dy });
  };

  const end = () => {
    origin.current = null;
    stick.x = 0;
    stick.y = 0;
    setKnob({ x: 0, y: 0 });
  };

  return (
    <div
      className="pointer-events-auto relative h-32 w-32 touch-none select-none rounded-full border border-ink/25 bg-ink/5 backdrop-blur-sm"
      onPointerDown={(e) => {
        capture(e);
        const r = e.currentTarget.getBoundingClientRect();
        origin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        move(e);
      }}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      aria-label="Movement joystick"
      role="application"
    >
      <div
        className="absolute left-1/2 top-1/2 h-14 w-14 rounded-full border border-red/70 bg-red/25"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}

function ActionButton({ label, action, hold, big }: { label: string; action?: Action; hold?: "laser"; big?: boolean }) {
  const [pressed, setPressed] = useState(false);
  const release = () => {
    setPressed(false);
    if (hold) held[hold] = false;
  };
  return (
    <button
      type="button"
      className={`pointer-events-auto touch-none select-none border font-mono text-[10px] font-medium uppercase tracking-wider backdrop-blur-sm transition-colors ${
        big ? "h-20 w-20" : "h-14 w-14"
      } ${pressed ? "border-red bg-red text-white" : "border-ink/30 bg-bg/60 text-ink"}`}
      onPointerDown={(e) => {
        e.preventDefault();
        capture(e);
        setPressed(true);
        if (action) emitAction(action);
        if (hold) held[hold] = true;
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      {label}
    </button>
  );
}

export default function TouchControls() {
  const driving = useAppStore((s) => s.driving);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <Joystick />
      <div className="grid grid-cols-3 items-end gap-2">
        {driving ? (
          <>
            <span />
            <span />
            <ActionButton label="Exit" action="ride" big />
          </>
        ) : (
          <>
            <ActionButton label="Light" action="flashlight" />
            <ActionButton label="Laser" hold="laser" />
            <ActionButton label="Ride" action="ride" />
            <ActionButton label="Grab" action="throw" />
            <ActionButton label="Use" action="interact" />
            <ActionButton label="Jump" action="jump" big />
          </>
        )}
      </div>
    </div>
  );
}
