/**
 * Bootprints and tyre tracks pressed into the regolith.
 *
 * With no wind or rain, the Apollo bootprints are still up there and will be
 * for millions of years — so here every step you take stays printed in the
 * ground (until the pool recycles the oldest). Two pools of flat decals,
 * each a single InstancedMesh: one with a ridged sole, one with the chevron
 * tread of the Apollo rover's wire-mesh wheels. Both textures are drawn on a
 * canvas at start-up, so there are no image files.
 *
 * Each decal lies flat against the surface it landed on (the normal comes
 * from the ground raycast) and is lifted a hair to avoid z-fighting.
 */
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { printQueue, type Print } from "./particleQueue";

const basis = new THREE.Matrix4();
const xAxis = new THREE.Vector3();
const zAxis = new THREE.Vector3();
const scale = new THREE.Vector3();
const position = new THREE.Vector3();
const quaternion = new THREE.Quaternion();
const hidden = new THREE.Matrix4().makeScale(0, 0, 0);

function canvasTexture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A sole with the horizontal ridges of an Apollo overshoe. */
function drawBoot(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.3, w * 0.42, h * 0.27, 0, 0, Math.PI * 2); // toe
  ctx.ellipse(w / 2, h * 0.76, w * 0.34, h * 0.2, 0, 0, Math.PI * 2); // heel
  ctx.fill();
  ctx.fillRect(w * 0.17, h * 0.3, w * 0.66, h * 0.46); // instep
  ctx.globalCompositeOperation = "destination-out";
  for (let y = h * 0.08; y < h * 0.95; y += h * 0.075) ctx.fillRect(0, y, w, h * 0.028);
}

/** Chevron tread, like the Lunar Roving Vehicle's woven wheels. */
function drawTyre(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = w * 0.12;
  for (let y = -h * 0.2; y < h * 1.2; y += h * 0.22) {
    ctx.beginPath();
    ctx.moveTo(0, y + h * 0.12);
    ctx.lineTo(w / 2, y);
    ctx.lineTo(w, y + h * 0.12);
    ctx.stroke();
  }
}

function PrintPool({ kind, max, size, draw }: { kind: Print["kind"]; max: number; size: [number, number]; draw: typeof drawBoot }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const cursor = useRef(0);
  const texture = useMemo(() => canvasTexture(draw, 64, 128), [draw]);
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), []);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    for (let i = 0; i < max; i++) m.setMatrixAt(i, hidden);
    m.instanceMatrix.needsUpdate = true;
  }, [max]);

  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    let changed = false;
    for (let i = printQueue.length - 1; i >= 0; i--) {
      const p = printQueue[i];
      if (p.kind !== kind) continue;
      printQueue.splice(i, 1);
      // Frame: y = surface normal, z = direction of travel flattened onto the surface.
      zAxis.copy(p.forward).addScaledVector(p.normal, -p.forward.dot(p.normal));
      if (zAxis.lengthSq() < 1e-6) continue;
      zAxis.normalize();
      xAxis.crossVectors(p.normal, zAxis);
      quaternion.setFromRotationMatrix(basis.makeBasis(xAxis, p.normal, zAxis));
      position.copy(p.position).addScaledVector(p.normal, 0.012);
      scale.set(size[0], 1, size[1]);
      m.setMatrixAt(cursor.current, basis.compose(position, quaternion, scale));
      cursor.current = (cursor.current + 1) % max;
      changed = true;
    }
    if (changed) m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, max]} frustumCulled={false} receiveShadow>
      <meshStandardMaterial
        map={texture}
        color="#4a4744"
        transparent
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-2}
        polygonOffsetUnits={-2}
        roughness={1}
      />
    </instancedMesh>
  );
}

export default function Tracks({ quality }: { quality: "low" | "high" }) {
  return (
    <>
      <PrintPool kind="boot" max={quality === "high" ? 260 : 120} size={[0.16, 0.32]} draw={drawBoot} />
      <PrintPool kind="tyre" max={quality === "high" ? 600 : 240} size={[0.22, 0.42]} draw={drawTyre} />
    </>
  );
}
