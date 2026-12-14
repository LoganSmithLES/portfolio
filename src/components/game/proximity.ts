/**
 * Shared "walk up to it and press E" behaviour for beacons, easter eggs,
 * the record player and the rover.
 *
 * Sensor colliders report every body that passes through them, including
 * rolling rocks, so we only count bodies tagged as the player or the rover
 * (via RigidBody userData) and keep a count rather than a boolean — leaving
 * through one edge while a rock enters another can't flip the state wrongly.
 * The floating label itself is in Prompt.tsx.
 */
import { useEffect, useRef, useState } from "react";
import type { IntersectionEnterPayload, IntersectionExitPayload } from "@react-three/rapier";
import { onAction, type Action } from "./input";
import { isTouchDevice } from "../../lib/device";

const ACTORS = new Set(["player", "rover"]);

/**
 * The tag set via <RigidBody userData={{ tag }}>. react-three-rapier stores
 * userData on the Rapier body itself (not on the Three.js object), so this is
 * where collision/intersection payloads expose it.
 */
export function bodyTag(target: { rigidBody?: { userData?: unknown } }): string | undefined {
  return (target.rigidBody?.userData as { tag?: string } | undefined)?.tag;
}

/** Button names to show in prompts — key letters on desktop, button labels on touch. */
export const KEY: Record<"interact" | "ride", string> = isTouchDevice()
  ? { interact: "Tap USE", ride: "Tap RIDE" }
  : { interact: "[E]", ride: "[R]" };

function isActor(payload: IntersectionEnterPayload | IntersectionExitPayload) {
  return ACTORS.has(bodyTag(payload.other) ?? "");
}

export function useProximity(action: Action | null, onTrigger?: () => void) {
  const [inRange, setInRange] = useState(false);
  const count = useRef(0);
  const inRangeRef = useRef(false);
  const triggerRef = useRef(onTrigger);

  useEffect(() => {
    triggerRef.current = onTrigger;
  }, [onTrigger]);

  useEffect(() => {
    if (!action) return;
    return onAction(action, () => {
      if (inRangeRef.current) triggerRef.current?.();
    });
  }, [action]);

  const sensorProps = {
    onIntersectionEnter: (p: IntersectionEnterPayload) => {
      if (!isActor(p)) return;
      count.current += 1;
      inRangeRef.current = true;
      setInRange(true);
    },
    onIntersectionExit: (p: IntersectionExitPayload) => {
      if (!isActor(p)) return;
      count.current = Math.max(0, count.current - 1);
      inRangeRef.current = count.current > 0;
      setInRange(count.current > 0);
    },
  };

  return { inRange, sensorProps };
}
