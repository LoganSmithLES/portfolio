/**
 * Device capability checks, so the 3D mode can scale itself down on phones
 * and old laptops instead of stuttering or crashing.
 */

export type Quality = "low" | "high";

export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function isTouchDevice(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Heuristic quality tier — phones, small screens and low-memory machines get "low". */
export function detectQuality(): Quality {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowMemory = (nav.deviceMemory ?? 8) <= 4;
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 4;
  const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 600;
  return isTouchDevice() || smallScreen || (lowMemory && fewCores) ? "low" : "high";
}
