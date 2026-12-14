/**
 * Full-screen frame for the moon mission: the WebGL canvas, keyboard and
 * touch input, and the HUD.
 *
 * Robustness:
 *  - Quality is picked per device: phones/low-memory machines get a capped
 *    pixel ratio, no shadows, and fewer particles/stars/terrain triangles.
 *  - If the GPU drops the WebGL context (driver reset, too many tabs), we
 *    show a message with a reload button instead of a frozen black screen.
 *  - Losing window focus releases any held input, so a key held while you
 *    alt-tab can't leave the laser firing or the astronaut walking.
 */
import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import { Link } from "react-router-dom";
import { keyboardMap } from "./controls";
import Scene from "./Scene";
import GameHUD from "./GameHUD";
import KeyboardBridge from "./KeyboardBridge";
import TouchControls from "./TouchControls";
import { held, look, stick } from "./input";
import { resetWorld } from "./shared";
import { MOON_RADIUS } from "./planet";
import { stopLaserHum } from "./sfx";
import { detectQuality, isTouchDevice } from "../../lib/device";
import { useAppStore } from "../../state/store";
import { usePageTitle } from "../../lib/usePageTitle";
import { moonNow } from "../../lib/astro";

function releaseInputs() {
  held.laser = false;
  stick.x = 0;
  stick.y = 0;
  look.x = 0;
  look.y = 0;
  stopLaserHum();
}

export default function GameLayout() {
  usePageTitle("Moon mission");
  const [quality] = useState(detectQuality);
  const [touch] = useState(isTouchDevice);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    window.addEventListener("blur", releaseInputs);
    return () => {
      window.removeEventListener("blur", releaseInputs);
      releaseInputs();
      useAppStore.getState().setDriving(false);
      useAppStore.getState().setSceneReady(false);
      resetWorld();
    };
  }, []);

  if (contextLost) {
    return (
      <div className="force-night flex h-dvh items-center justify-center bg-bg p-6 text-center text-ink">
        <div className="hud-box crop max-w-sm p-8">
          <p className="label text-red">Signal lost</p>
          <p className="mt-3 text-sm text-ink-2">The graphics card reset the 3D view. Reload to land again.</p>
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" onClick={() => window.location.reload()} className="btn btn-red">
              Reload
            </button>
            <Link to="/" className="btn btn-ghost">
              Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="force-night relative h-dvh w-screen touch-none overflow-hidden bg-bg">
      <KeyboardControls map={keyboardMap}>
        <KeyboardBridge />
        <Canvas
          role="img"
          aria-label="The moon mission: a small round moon in 3D with an astronaut you steer. The on-screen panels describe what you find."
          shadows={quality === "high" ? "percentage" : false}
          dpr={quality === "high" ? [1, 2] : [1, 1.25]}
          gl={{ antialias: quality === "high", powerPreference: "high-performance" }}
          camera={{ fov: 55, near: 0.1, far: 420, position: [5, MOON_RADIUS + 6, 5] }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              setContextLost(true);
            });
          }}
        >
          {/* Rapier loads its WebAssembly asynchronously, which suspends. */}
          <Suspense fallback={null}>
            <Scene quality={quality} />
          </Suspense>
        </Canvas>
      </KeyboardControls>
      {touch && <TouchControls />}
      <GameHUD touch={touch} />
      <LoadingScreen />
    </div>
  );
}

/** Covers the canvas while the physics engine and textures warm up. */
function LoadingScreen() {
  const ready = useAppStore((s) => s.sceneReady);
  const [realMoon] = useState(() => moonNow(Date.now()));
  if (ready) return null;
  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-bg" role="status" aria-live="polite">
      <div className="relative h-14 w-14" aria-hidden="true">
        <div className="absolute inset-0 rounded-full border border-rule-2" />
        <div className="absolute inset-0 animate-spin rounded-full border-t border-red [animation-duration:1.6s] motion-reduce:animate-none" />
        <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink-2" />
      </div>
      <p className="label animate-pulse-soft text-ink">Initialising EVA systems</p>
      <p className="max-w-xs text-center text-xs text-ink-3">Building a moon, loading the physics engine and NASA imagery. A few seconds on first visit.</p>
      <p className="serif max-w-xs text-center text-[15px] italic text-ink-2">
        Meanwhile the real one is a {realMoon.phase.toLowerCase()} tonight, {Math.round(realMoon.illuminated * 100)}% lit.
      </p>
    </div>
  );
}
