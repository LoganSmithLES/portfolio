/**
 * A record player on the Moon, with records scattered around it.
 *
 * Press E beside it to drop the needle; press again to change record, and
 * once more after the last one to stop. The music is composed on the fly
 * with Web Audio oscillators (a tiny step sequencer), so there are no audio
 * files and nothing copyrighted. Each record on the ground is one of the
 * tracks, colour-matched by its label. Respects the HUD mute button.
 */
import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { RECORD_PLAYER } from "./layout";
import SurfaceAnchor, { useAnchor } from "./SurfaceAnchor";
import { KEY, useProximity } from "./proximity";
import Prompt from "./Prompt";
import { isMuted } from "./sfx";
import { spawnSparks } from "./particleQueue";
import { useAppStore } from "../../state/store";

interface Track {
  name: string;
  label: string; // record label colour
  wave: OscillatorType;
  stepMs: number;
  /** Lead notes as frequencies; 0 = rest. */
  lead: number[];
  /** Optional bass line, one note per 2 steps. */
  bass?: number[];
  noteLen: number;
}

// Notes (Hz) for readability.
const N = { C3: 130.8, D3: 146.8, E3: 164.8, G3: 196, A3: 220, C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, G4: 392, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3 };

const TRACKS: Track[] = [
  {
    name: "Lunar Lullaby",
    label: "#d9b876",
    wave: "triangle",
    stepMs: 260,
    lead: [N.C4, N.E4, N.G4, N.E4, N.A4, N.G4, N.E4, N.C4, N.G4, N.D5, N.G4, N.E4, N.C4, N.E4, N.C4, N.G4],
    noteLen: 0.5,
  },
  {
    name: "Rover Funk",
    label: "#ff5a76",
    wave: "square",
    stepMs: 160,
    lead: [N.E4, 0, N.E4, N.G4, 0, N.A4, 0, N.G4, N.E4, 0, N.D4, 0, N.E4, 0, 0, 0],
    bass: [N.E3, N.E3, N.G3, N.A3, N.E3, N.E3, N.D3, N.D3],
    noteLen: 0.14,
  },
  {
    name: "Tranquility Base",
    label: "#6fd6f0",
    wave: "sine",
    stepMs: 520,
    lead: [N.C4, 0, N.G4, 0, N.E4, 0, N.D4, 0, N.A3, 0, N.E4, 0, N.G4, 0, N.C5, 0],
    bass: [N.C3, N.C3, N.A3, N.A3, N.G3, N.G3, N.E3, N.E3],
    noteLen: 1.6,
  },
  {
    name: "T-minus Ten",
    label: "#4fd8a6",
    wave: "sawtooth",
    stepMs: 140,
    lead: [N.A4, N.C5, N.E5, N.C5, N.A4, N.E4, N.A4, N.C5, N.G4, N.B4, N.D5, N.B4, N.G4, N.D4, N.G4, N.B4],
    bass: [N.A3, N.A3, N.A3, N.A3, N.G3, N.G3, N.G3, N.G3],
    noteLen: 0.12,
  },
];

/** A tiny step sequencer. One instance, one AudioContext, created on first play. */
class MoonTunes {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private track: Track | null = null;

  play(track: Track) {
    this.stop();
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.07;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") void this.ctx.resume();
    } catch {
      return; // no Web Audio: the platter still spins, silently
    }
    this.track = track;
    this.step = 0;
    this.tick();
  }

  private note(freq: number, len: number, wave: OscillatorType, gain: number) {
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = wave;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(gain, now + Math.min(0.03, len / 4));
    g.gain.exponentialRampToValueAtTime(0.001, now + len);
    osc.connect(g).connect(this.master!);
    osc.start(now);
    osc.stop(now + len + 0.05);
  }

  private tick() {
    const t = this.track;
    if (!t || !this.ctx) return;
    if (!isMuted()) {
      const lead = t.lead[this.step % t.lead.length];
      if (lead) this.note(lead, t.noteLen, t.wave, t.wave === "sine" ? 0.9 : 0.55);
      if (t.bass && this.step % 2 === 0) {
        this.note(t.bass[(this.step / 2) % t.bass.length], (t.stepMs * 1.8) / 1000, "sine", 0.8);
      }
    }
    this.step++;
    this.timer = window.setTimeout(() => this.tick(), t.stepMs);
  }

  stop() {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
    this.track = null;
  }

  dispose() {
    this.stop();
    void this.ctx?.close();
    this.ctx = null;
  }
}

function RecordDisc({ x, z, baseY, rotation, label }: { x: number; z: number; baseY: number; rotation: number; label: string }) {
  // Positioned relative to the record player; baseY is the ground height at that spot in the player's frame.
  return (
    <group position={[x, baseY, z]} rotation={[0, rotation, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.32, 0.32, 0.015, 24]} />
        <meshStandardMaterial color="#15161a" roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.009, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.004, 16]} />
        <meshStandardMaterial color={label} roughness={0.5} />
      </mesh>
    </group>
  );
}

const SCATTER: [number, number, number][] = [
  [1.2, 0.5, 0.4],
  [-1.0, 1.0, 1.8],
  [0.6, -1.2, 2.6],
  [-1.3, -0.7, 4.1],
];

export default function RecordPlayer() {
  const anchor = useAnchor(RECORD_PLAYER, 120);
  const [trackIndex, setTrackIndex] = useState(-1); // -1 = stopped
  const platter = useRef<THREE.Mesh>(null);
  const tunes = useRef<MoonTunes | null>(null);
  const pushToast = useAppStore((s) => s.pushToast);

  useEffect(() => {
    tunes.current = new MoonTunes();
    return () => tunes.current?.dispose();
  }, []);

  const { inRange, sensorProps } = useProximity("interact", () => {
    setTrackIndex((i) => (i + 1 >= TRACKS.length ? -1 : i + 1));
  });

  // Side effects live here (not in the state updater), so StrictMode can't double-start the music.
  useEffect(() => {
    if (trackIndex < 0) {
      tunes.current?.stop();
      return;
    }
    const track = TRACKS[trackIndex];
    tunes.current?.play(track);
    pushToast(`♪ Now playing: ${track.name}`);
    const p = anchor.toWorld([0, 0.6, 0]);
    spawnSparks(p.x, p.y, p.z, 14, track.label, 1.2);
  }, [trackIndex, pushToast, anchor]);

  useFrame((_, delta) => {
    if (trackIndex >= 0 && platter.current) platter.current.rotation.y += delta * 3.5;
  });

  const playing = trackIndex >= 0;
  const nextName = trackIndex + 1 >= TRACKS.length ? null : TRACKS[trackIndex + 1].name;

  return (
    <SurfaceAnchor anchor={anchor}>
      {/* cabinet */}
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.36, 0.8]} />
        <meshStandardMaterial color="#6b4a35" roughness={0.7} />
      </mesh>
      {/* platter with the current record's label */}
      <mesh ref={platter} position={[0.05, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.34, 0.34, 0.02, 24]} />
        <meshStandardMaterial color="#1c1d21" roughness={0.4} />
      </mesh>
      <mesh position={[0.05, 0.395, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.01, 16]} />
        <meshStandardMaterial color={playing ? TRACKS[trackIndex].label : "#3a3f47"} roughness={0.5} />
      </mesh>
      {/* tonearm swings onto the record while playing */}
      <group position={[0.55, 0.42, -0.28]} rotation={[0, playing ? -0.5 : -0.15, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.32, 0.02, 0.02]} />
          <meshStandardMaterial color="#c7ccd4" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>
      <mesh position={[-0.45, 0.38, 0.32]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color={playing ? "#6fd6f0" : "#4a5468"} emissive={playing ? "#6fd6f0" : "#000000"} emissiveIntensity={1.5} toneMapped={false} />
      </mesh>

      {SCATTER.map(([dx, dz, rot], i) => (
        <RecordDisc
          key={i}
          x={dx}
          z={dz}
          baseY={anchor.groundY(dx, dz) + 0.03}
          rotation={rot}
          label={TRACKS[i].label}
        />
      ))}

      {/* solid cabinet so you can't walk through it, plus the interaction zone */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.55, 0.2, 0.4]} position={[0, 0.2, 0]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} sensor>
        <CylinderCollider args={[0.8, 1.7]} position={[0, 0.6, 0]} {...sensorProps} />
      </RigidBody>

      {inRange && (
        <Prompt
          position={[0, 1.3, 0]}
          text={`${KEY.interact} ${nextName ? (playing ? `Next: ${nextName}` : `Play ${nextName}`) : "Stop the music"}`}
        />
      )}
    </SurfaceAnchor>
  );
}
