/**
 * The astronaut's body, built from primitive shapes, with a procedural walk
 * cycle: arms and legs hang from pivot groups at the shoulders and hips and
 * swing opposite each other, scaled by how fast you're moving (speedRef:
 * 0..1 walking, up to ~1.8 running). Running quickens the cadence and
 * lengthens the stride a little, with a forward lean and a higher bound.
 * Standing still gives a slow "breathing" bob instead.
 *
 * The helmet carries a spotlight (the flashlight). Its target is a child
 * object in front of the visor, so the beam turns with the body.
 */
import { useEffect, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function AstronautMesh({
  speedRef,
  flashlightOn,
}: {
  speedRef: RefObject<number>;
  flashlightOn: boolean;
}) {
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const bodyBob = useRef<THREE.Group>(null);
  const spotRef = useRef<THREE.SpotLight>(null);
  const spotTargetRef = useRef<THREE.Object3D>(null);

  useEffect(() => {
    if (spotRef.current && spotTargetRef.current) {
      spotRef.current.target = spotTargetRef.current;
    }
  }, []);

  const walkPhase = useRef(0);

  useFrame((state, delta) => {
    const speed = speedRef.current ?? 0;
    walkPhase.current += delta * (4 + speed * 4);

    const walk = Math.min(speed, 1);
    const run = Math.max(0, speed - 1); // 0 walking .. ~0.8 flat out
    const stride = 0.55 * walk + 0.3 * run;
    const swing = Math.sin(walkPhase.current) * stride;
    const counterSwing = Math.sin(walkPhase.current + Math.PI) * stride;

    const armReach = 0.6 + 0.5 * run;
    if (leftArm.current) leftArm.current.rotation.x = counterSwing * armReach;
    if (rightArm.current) rightArm.current.rotation.x = swing * armReach;
    if (leftLeg.current) leftLeg.current.rotation.x = swing;
    if (rightLeg.current) rightLeg.current.rotation.x = counterSwing;

    if (bodyBob.current) {
      const idle = speed < 0.05 ? Math.sin(state.clock.elapsedTime * 1.6) * 0.02 : 0;
      bodyBob.current.position.y = Math.abs(Math.sin(walkPhase.current * 2)) * (0.05 * walk + 0.1 * run) + idle;
      bodyBob.current.rotation.z = Math.sin(walkPhase.current) * 0.04 * walk;
      bodyBob.current.rotation.x = THREE.MathUtils.lerp(bodyBob.current.rotation.x, 0.22 * run, Math.min(1, delta * 8));
    }
  });

  return (
    <group ref={bodyBob} castShadow>
      {/* torso */}
      <mesh position={[0, 0, 0]} castShadow>
        <capsuleGeometry args={[0.32, 0.5, 4, 8]} />
        <meshStandardMaterial color="#eef1f5" roughness={0.6} />
      </mesh>

      {/* backpack */}
      <mesh position={[0, 0.05, -0.28]} castShadow>
        <boxGeometry args={[0.36, 0.5, 0.22]} />
        <meshStandardMaterial color="#c7cdd6" roughness={0.7} />
      </mesh>

      {/* helmet */}
      <mesh position={[0, 0.62, 0]} castShadow>
        <sphereGeometry args={[0.26, 16, 16]} />
        <meshStandardMaterial color="#f4f6f9" roughness={0.4} />
      </mesh>
      {/* visor */}
      <mesh position={[0, 0.62, 0.14]} castShadow>
        <sphereGeometry args={[0.18, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial color="#6fd6f0" roughness={0.15} metalness={0.4} emissive="#163544" emissiveIntensity={0.3} />
      </mesh>

      {/* flashlight, mounted on the helmet */}
      <spotLight
        ref={spotRef}
        position={[0, 0.68, 0.22]}
        angle={0.35}
        penumbra={0.4}
        intensity={flashlightOn ? 28 : 0}
        distance={18}
        color="#eaf6ff"
        castShadow={flashlightOn}
      />
      {/* aimed a little down so the beam lights the ground a few metres ahead */}
      <object3D ref={spotTargetRef} position={[0, -0.5, 4]} />

      {/* arms (pivoted from the shoulder) */}
      <group ref={rightArm} position={[0.36, 0.28, 0]}>
        <mesh position={[0.06, -0.2, 0]} rotation={[0, 0, -0.15]} castShadow>
          <capsuleGeometry args={[0.1, 0.4, 4, 8]} />
          <meshStandardMaterial color="#eef1f5" roughness={0.6} />
        </mesh>
      </group>
      <group ref={leftArm} position={[-0.36, 0.28, 0]}>
        <mesh position={[-0.06, -0.2, 0]} rotation={[0, 0, 0.15]} castShadow>
          <capsuleGeometry args={[0.1, 0.4, 4, 8]} />
          <meshStandardMaterial color="#eef1f5" roughness={0.6} />
        </mesh>
      </group>

      {/* legs (pivoted from the hip) */}
      <group ref={rightLeg} position={[0.15, -0.35, 0]}>
        <mesh position={[0, -0.27, 0]} castShadow>
          <capsuleGeometry args={[0.12, 0.4, 4, 8]} />
          <meshStandardMaterial color="#dfe3e8" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.57, 0.05]} castShadow>
          <boxGeometry args={[0.16, 0.14, 0.26]} />
          <meshStandardMaterial color="#3a3f47" roughness={0.8} />
        </mesh>
      </group>
      <group ref={leftLeg} position={[-0.15, -0.35, 0]}>
        <mesh position={[0, -0.27, 0]} castShadow>
          <capsuleGeometry args={[0.12, 0.4, 4, 8]} />
          <meshStandardMaterial color="#dfe3e8" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.57, 0.05]} castShadow>
          <boxGeometry args={[0.16, 0.14, 0.26]} />
          <meshStandardMaterial color="#3a3f47" roughness={0.8} />
        </mesh>
      </group>

      {/* chest accent */}
      <mesh position={[0, 0.05, 0.29]}>
        <boxGeometry args={[0.18, 0.18, 0.03]} />
        <meshStandardMaterial color="#6fd6f0" roughness={0.5} emissive="#163544" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}
