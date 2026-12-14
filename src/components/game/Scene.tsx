/**
 * The moon mission scene graph. Everything physical lives inside <Physics>
 * (Rapier). The moon is a small planet (planet.ts) you can walk or drive all
 * the way round; Rapier's own gravity is off and SphericalGravity pulls
 * everything towards the centre instead. A fixed 60 Hz physics step keeps
 * behaviour identical on fast and slow machines.
 *
 * Where things are: layout.ts (compass bearing + distance from the landing site).
 */
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { useAppStore } from "../../state/store";
import SkyAndStars from "./SkyAndStars";
import MoonGround from "./MoonGround";
import SphericalGravity, { PHYSICS_STEP } from "./SphericalGravity";
import Scatter from "./Scatter";
import Player from "./Player";
import Rover from "./Rover";
import OrbitCameraRig from "./OrbitCameraRig";
import GamepadInput from "./GamepadInput";
import FactBeacon from "./FactBeacon";
import RockField from "./RockField";
import TargetRing from "./TargetRing";
import ApolloSite from "./ApolloSite";
import RecordPlayer from "./RecordPlayer";
import EasterEggs from "./EasterEggs";
import Laser from "./Laser";
import Particles from "./Particles";
import Tracks from "./Tracks";
import { BEACONS } from "./layout";
import { transmissions } from "../../content/profile";

/** Tells the HUD to drop the loading screen once a few frames have actually rendered. */
function ReadySignal() {
  const frames = useRef(0);
  const setReady = useAppStore((s) => s.setSceneReady);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) setReady(true);
  });
  return null;
}

export default function Scene({ quality }: { quality: "low" | "high" }) {
  return (
    <>
      <ReadySignal />
      <SkyAndStars quality={quality} />

      <Physics gravity={[0, 0, 0]} timeStep={PHYSICS_STEP}>
        <SphericalGravity />
        <MoonGround quality={quality} />
        <Scatter quality={quality} />
        <Player />
        <Rover />
        <RockField />
        <TargetRing />
        <ApolloSite />
        <RecordPlayer />
        <EasterEggs />
        {transmissions.map((t, i) => (
          <FactBeacon key={t.id} id={t.id} index={i} at={BEACONS[i % BEACONS.length]} />
        ))}
        <Laser />
      </Physics>

      <Tracks quality={quality} />
      <Particles quality={quality} />
      <OrbitCameraRig />
      <GamepadInput />
    </>
  );
}
