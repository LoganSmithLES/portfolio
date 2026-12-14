/**
 * Stands its children upright on the moon's surface at a map position.
 *
 * Inside, everything is modelled as if on flat ground (y = 0 is the ground,
 * +y is up). Rigid bodies inside work too: react-three-rapier reads each
 * body's starting pose from its world matrix, so colliders end up on the
 * sphere in the right place and orientation.
 */
import { useMemo, type ReactNode } from "react";
import { makeAnchor, type Anchor } from "./planet";
import type { MapXZ } from "./layout";

export function useAnchor(at: MapXZ, yawDeg = 0): Anchor {
  // Map positions are constants, so the anchor is computed once per prop.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => makeAnchor(at, yawDeg), [at[0], at[1], yawDeg]);
}

export default function SurfaceAnchor({ anchor, children }: { anchor: Anchor; children: ReactNode }) {
  return (
    <group position={anchor.position} quaternion={anchor.quaternion}>
      {children}
    </group>
  );
}
