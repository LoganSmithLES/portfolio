/**
 * System diagrams for the featured projects (keyed by project id in
 * profile.ts), drawn by SystemDiagram.tsx. Coordinates are in SVG units on
 * a 560 × 300 sheet. Wires are orthogonal polylines listed point by point;
 * `live` ones get marching dashes to show data flowing.
 *
 * Keep these to what the project write-ups say — no invented hardware.
 */

export interface DiagramNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  tone?: "red" | "blue";
}

export interface DiagramWire {
  points: [number, number][];
  label?: string;
  labelAt?: [number, number];
  live?: "red" | "blue";
  dashed?: boolean;
  /** Arrowheads at both ends (a two-way link). */
  both?: boolean;
}

export interface DiagramGroup {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

export interface Diagram {
  groups: DiagramGroup[];
  nodes: DiagramNode[];
  wires: DiagramWire[];
  /** A strip of LEDs (the sculpture): position and number of LEDs. */
  leds?: { x: number; y: number; count: number; label: string };
}

export const diagrams: Record<string, Diagram> = {
  "proj-pepper": {
    groups: [
      { x: 12, y: 24, w: 152, h: 258, label: "Pepper · NAOqi" },
      { x: 396, y: 24, w: 152, h: 258, label: "Cloud APIs" },
    ],
    nodes: [
      { id: "mic", x: 28, y: 46, w: 120, h: 46, title: "Microphone", sub: "speech in" },
      { id: "voice", x: 28, y: 136, w: 120, h: 46, title: "Voice + gesture", sub: "speech, animations" },
      { id: "tablet", x: 28, y: 222, w: 120, h: 46, title: "Tablet", sub: "picture shown live" },
      { id: "orch", x: 214, y: 106, w: 132, h: 80, title: "Orchestrator", sub: "async Python", tone: "red" },
      { id: "llm", x: 412, y: 46, w: 120, h: 46, title: "GPT-4o", sub: "dialogue + scene" },
      { id: "img", x: 412, y: 222, w: 120, h: 46, title: "Image model", sub: "draws the topic" },
      { id: "fb", x: 214, y: 228, w: 132, h: 40, title: "Fallback timer", sub: "never freeze", tone: "blue" },
    ],
    wires: [
      { points: [[148, 69], [181, 69], [181, 126], [214, 126]], label: "transcript", labelAt: [181, 98], live: "red" },
      { points: [[346, 126], [379, 126], [379, 69], [412, 69]], label: "dialogue", labelAt: [379, 98], live: "red", both: true },
      { points: [[214, 159], [148, 159]], label: "say", labelAt: [181, 152], live: "blue" },
      { points: [[346, 166], [379, 166], [379, 245], [412, 245]], label: "scene", labelAt: [379, 206] },
      { points: [[472, 268], [472, 292], [88, 292], [88, 268]], label: "image", labelAt: [280, 292], live: "blue" },
      { points: [[280, 228], [280, 186]], dashed: true },
    ],
  },

  "proj-statue": {
    groups: [{ x: 178, y: 24, w: 204, h: 190, label: "Raspberry Pi · Python" }],
    nodes: [
      { id: "cam", x: 16, y: 50, w: 122, h: 46, title: "Pixy2 camera", sub: "colour blocks" },
      { id: "mic", x: 16, y: 146, w: 122, h: 46, title: "Microphone", sub: "crowd noise" },
      { id: "track", x: 194, y: 44, w: 172, h: 42, title: "Visitor tracker", sub: "who's there, which colour" },
      { id: "share", x: 194, y: 104, w: 172, h: 42, title: "Share allocator", sub: "exact split of the strip", tone: "red" },
      { id: "guard", x: 194, y: 164, w: 172, h: 42, title: "Watchdog + black box", sub: "self-checks, event log", tone: "blue" },
      { id: "wled", x: 424, y: 104, w: 120, h: 42, title: "WLED", sub: "LED controller" },
    ],
    wires: [
      { points: [[138, 73], [166, 73], [166, 65], [194, 65]], label: "blocks", labelAt: [152, 60], live: "red" },
      { points: [[280, 86], [280, 104]] },
      { points: [[138, 169], [160, 169], [160, 133], [194, 133]], label: "level", labelAt: [149, 150], live: "blue" },
      { points: [[366, 125], [424, 125]], label: "frames", labelAt: [395, 118], live: "red" },
      { points: [[484, 146], [484, 238]], live: "red" },
      { points: [[366, 185], [374, 185], [374, 65], [366, 65]], dashed: true },
    ],
    leds: { x: 24, y: 244, count: 64, label: "LED strip — colours split in exact shares" },
  },

  "proj-arm": {
    groups: [{ x: 196, y: 24, w: 178, h: 250, label: "ESP32 firmware · C++" }],
    nodes: [
      { id: "ctrl", x: 16, y: 62, w: 124, h: 46, title: "Controller", sub: "Bluetooth LE app" },
      { id: "beat", x: 16, y: 184, w: 124, h: 46, title: "Heartbeat", sub: "link check", tone: "blue" },
      { id: "esp", x: 212, y: 48, w: 146, h: 74, title: "Motion control", sub: "teach & replay, smoothing", tone: "red" },
      { id: "store", x: 212, y: 150, w: 146, h: 42, title: "Waypoints", sub: "taught positions" },
      { id: "safe", x: 212, y: 214, w: 146, h: 42, title: "Safety", sub: "link lost → disarm", tone: "blue" },
      { id: "servo", x: 424, y: 62, w: 120, h: 46, title: "Servos", sub: "joint drives" },
      { id: "grip", x: 424, y: 156, w: 120, h: 46, title: "Gripper", sub: "3D-printed, holds tubes" },
    ],
    wires: [
      { points: [[140, 85], [212, 85]], label: "BLE commands", labelAt: [176, 78], live: "red" },
      { points: [[140, 207], [176, 207], [176, 235], [212, 235]], label: "beat", labelAt: [176, 222], live: "blue", dashed: true },
      { points: [[285, 122], [285, 150]], both: true },
      { points: [[285, 214], [285, 200], [366, 200], [366, 100], [358, 100]], dashed: true },
      { points: [[358, 85], [424, 85]], label: "angles", labelAt: [391, 78], live: "red" },
      { points: [[484, 108], [484, 156]] },
    ],
  },
};
