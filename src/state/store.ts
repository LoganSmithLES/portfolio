/**
 * Game state for the moon mission (zustand). Lives only in memory: progress
 * survives hopping between the mission and the dossier, but nothing is ever
 * written to the browser, so a reload starts fresh.
 */
import { create } from "zustand";
import { transmissions } from "../content/profile";
import { easterEggs } from "../content/easterEggs";

/** The pop-up card shown when you recover a data module or find an egg. */
export interface MissionMessage {
  kicker: string;
  title: string;
  body: string;
  /** The mission-complete card: also offers the way back to the site. */
  final?: boolean;
}

interface GameState {
  collected: Set<string>;
  collect: (id: string) => void;

  eggsFound: Set<string>;
  findEgg: (id: string) => void;

  message: MissionMessage | null;
  clearMessage: () => void;

  /** Short-lived banner, e.g. "Swish!" when a rock goes through the hoop. */
  toast: { id: number; text: string } | null;
  pushToast: (text: string) => void;
  clearToast: (id: number) => void;

  targetHits: number;
  registerTargetHit: () => void;

  driving: boolean;
  setDriving: (driving: boolean) => void;

  /** False until the 3D scene has drawn its first frame (drives the loading screen). */
  sceneReady: boolean;
  setSceneReady: (ready: boolean) => void;

  /** When the astronaut first touched down this visit (for the mission clock). */
  landedAt: number | null;
  /** The ending is shown once, when every transmission and egg has been found. */
  completeShown: boolean;
  showComplete: (odometerMetres: number) => void;
}

export const useAppStore = create<GameState>((set, get) => ({
  collected: new Set(),
  collect: (id) => {
    if (get().collected.has(id)) return;
    const t = transmissions.find((x) => x.id === id);
    if (!t) return;
    const next = new Set(get().collected).add(id);
    set({ collected: next, message: { kicker: "Transmission received", title: t.title, body: t.body } });
  },

  eggsFound: new Set(),
  findEgg: (id) => {
    const egg = easterEggs.find((e) => e.id === id);
    if (!egg) return;
    const next = new Set(get().eggsFound).add(id);
    set({ eggsFound: next, message: { kicker: `Easter egg ${next.size}/${easterEggs.length}`, title: egg.title, body: egg.body } });
  },

  message: null,
  clearMessage: () => set({ message: null }),

  toast: null,
  pushToast: (text) => set({ toast: { id: Date.now(), text } }),
  // Only clears if no newer toast has replaced it in the meantime.
  clearToast: (id) => set((s) => (s.toast?.id === id ? { toast: null } : s)),

  targetHits: 0,
  registerTargetHit: () => {
    const hits = get().targetHits + 1;
    set({ targetHits: hits });
    get().pushToast(hits === 1 ? "Swish! First hoop shot" : `Swish! ×${hits}`);
  },

  driving: false,
  setDriving: (driving) => set({ driving }),

  sceneReady: false,
  setSceneReady: (sceneReady) => set((s) => ({ sceneReady, landedAt: sceneReady && s.landedAt === null ? Date.now() : s.landedAt })),

  landedAt: null,
  completeShown: false,
  showComplete: (odometerMetres) => {
    const { landedAt, targetHits } = get();
    const minutes = Math.max(1, Math.round((Date.now() - (landedAt ?? Date.now())) / 60000));
    const hoops = targetHits === 0 ? "no hoop shots (the rocks are by the hoop)" : `${targetHits} hoop shot${targetHits === 1 ? "" : "s"}`;
    set({
      completeShown: true,
      message: {
        kicker: "Mission complete",
        title: "Every transmission recovered. Every secret found.",
        body: `${minutes} minute${minutes === 1 ? "" : "s"} on the surface, ${Math.round(odometerMetres).toLocaleString("en-GB")} m on the odometer, ${hoops}. That's the whole moon. Thank you for walking all of it.`,
        final: true,
      },
    });
  },
}));

export const totalTransmissions = transmissions.length;
export const totalEggs = easterEggs.length;
