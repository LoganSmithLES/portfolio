/**
 * All the words on the site live here — edit this file to update the
 * home page, the travel map, the support page, the games page, and the
 * in-game transmissions.
 *
 * PRIVACY RULES for this file (it ends up in public JavaScript):
 *  - no home town, street, current address, phone number, or student IDs;
 *  - locations stay at country level;
 *  - the email address lives in src/lib/safety.ts (obfuscated), not here.
 * Blog posts live separately as Markdown in src/content/blog/.
 */

export interface ProfileLink {
  label: string;
  /** Omit for the email link, which is assembled on click (see lib/safety.ts). */
  url?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  dates: string;
  bullets: string[];
}

export interface ProjectEntry {
  id: string;
  name: string;
  /** One-line hook shown first on the card. */
  summary: string;
  description: string;
  highlights?: string[];
  tech: string[];
  link?: string;
  linkLabel?: string;
  /** A page on this site where it can be tried, e.g. "/games/miner". */
  play?: string;
  playLabel?: string;
  /** Path under /public, e.g. "images/foo.jpg". */
  image?: string;
  imageAlt?: string;
  featured?: boolean;
  status?: string;
}

export interface EducationEntry {
  id: string;
  school: string;
  credential: string;
  dates: string;
  details?: string;
}

export interface VisitedPlace {
  id: string;
  place: string;
  lat: number;
  lon: number;
}

// Deliberately places visited only — no hometown, current address, or
// anything that could pinpoint where I live. Just travel, for fun.
export const journey = {
  visited: [
    { id: "paris", place: "Paris", lat: 48.8566, lon: 2.3522 },
    { id: "brussels", place: "Brussels", lat: 50.8503, lon: 4.3517 },
    { id: "bruges", place: "Bruges", lat: 51.2093, lon: 3.2247 },
    { id: "amsterdam", place: "Amsterdam", lat: 52.3676, lon: 4.9041 },
    { id: "austin", place: "Austin, TX", lat: 30.2672, lon: -97.7431 },
    { id: "ft-lauderdale", place: "Fort Lauderdale, FL", lat: 26.1224, lon: -80.1373 },
    { id: "dc", place: "Washington, D.C.", lat: 38.9072, lon: -77.0369 },
    { id: "nyc", place: "New York City", lat: 40.7128, lon: -74.006 },
  ] as VisitedPlace[],
};

export interface Supporter {
  name: string;
  note?: string;
}

// TODO: once I've set up an account with a real platform (Buy Me a Coffee,
// Ko-fi, PayPal.me, etc.), set comingSoon to false and point url at it. Only https:// links are accepted (see safeHref in lib/safety.ts).
export const donation = {
  comingSoon: true,
  url: "",
  platformName: "Coming soon",
  headline: "Help fund the next degree",
  blurb:
    "Robotics research isn't cheap, and neither is grad school. If this site (or the moon) was worth a coffee, it goes straight toward student loans.",
  // TODO: check this matches what support actually goes on.
  uses: [
    { label: "Grad school", text: "MSc fees, books and student loans." },
    { label: "Parts", text: "Sensors, servos and boards for robotics side projects." },
    { label: "Game dev", text: "Tools, assets and, one day, a Steam release." },
  ],
};

// Manually maintained — add a line per supporter (first names or handles
// only, and only with their permission). Listed in order.
export const supporters: Supporter[] = [];

export interface GameEntry {
  id: string;
  title: string;
  /** One line under the title. */
  summary: string;
  description: string;
  /** What it's built with. */
  stack: string[];
  status: string;
  /** Site path to play it here, e.g. "/mission". */
  play?: string;
  /** Source code or download page (https only). */
  link?: string;
  linkLabel?: string;
  /** Steam store page once it exists — shows a "Wishlist on Steam" link. */
  steamUrl?: string;
}

// GAME DEV. Everything here is a plain link — no Steam widgets or embeds —
// so visitors' browsers never contact Steam unless they click.
// TODO: once they exist, add https links for steamDeveloperUrl (Steam
// developer page or profile), itchUrl, and each game's steamUrl. Empty strings show as "not connected yet" on /games.
export const gamedev = {
  steamDeveloperUrl: "",
  itchUrl: "",
  intro:
    "Robotics is what I do for work. Making games is what I do for fun, and the two overlap more than you'd think: physics, control, cameras, state machines, and making something feel right in your hands.",
  games: [
    {
      id: "moon",
      title: "Moon Mission",
      summary: "A tiny round moon you can walk all the way around.",
      description:
        "A 46-metre moon with spherical gravity, a 20-minute day/night cycle, a drivable rover, nine data beacons, nine hidden film references and a navigation globe. Walk in a straight line and you come back to where you started.",
      stack: ["TypeScript", "Three.js", "React Three Fiber", "Rapier physics"],
      status: "Playable in your browser",
      play: "/mission",
      link: "https://github.com/LoganSmithLES",
      linkLabel: "GitHub",
      steamUrl: "",
    },
    {
      id: "miner",
      title: "Miner's Treasure Hunt",
      summary: "A console adventure game written in C.",
      description:
        "Navigate a 12×12 mine, collect and trade ores, manage inventory and upgrades, and beat the leaderboard. Old-school text adventure rules, written from scratch.",
      stack: ["C", "CMake", "ported to TypeScript for the browser"],
      status: "Playable in your browser",
      play: "/games/miner",
      link: "https://github.com/LoganSmithLES/MinersTreasureHunt",
      linkLabel: "C source",
    },
  ] as GameEntry[],
};

/** "What I'm doing now" — the quick-update panel (a /now page, nownownow.com style). */
export const now = {
  updated: "2026-11-02",
  items: [
    { label: "Studying", text: "MSc Biorobotics at the University of Bristol: muscle-powered robots, biohybrid systems and bio-inspired control." },
    { label: "Writing", text: "A plain-English piece on lab-grown muscle robots and why they're still so small." },
    { label: "Exploring", text: "Self-powered biosensors, and what it would take to monitor rivers with algae-driven electronics." },
    { label: "Building", text: "An interactive LED sculpture that reads visitors' colours, and this website (including the moon)." },
  ],
};

export const profile = {
  name: "Logan Smith",
  callsign: "L-SMITH-1",
  role: "Robotics Engineer, Biorobotics Researcher",
  tagline: "I build robots that see, talk and move, and I'm learning how to make them out of living muscle.",
  location: "United Kingdom",
  /**
   * The paragraph that lights up word by word on the home page. First
   * person, plain words. *Asterisks* set a word in italics.
   */
  intro:
    "I'm a robotics engineer. I got a First in Robotics at UWE and I'm now doing an MSc in Biorobotics at Bristol on a Think Big scholarship. For my dissertation I got a Pepper robot to draw pictures of whatever you were talking about, live, and that work is now submitted to ICSR 2026. I like projects where hardware, software and people meet. Robotics is my *work.* Making games is my *passion.* Space is the *dream.*",
  // TODO: make this the kind of role I'm after (e.g. "graduate robotics roles
  // from September 2027"). It shows under my name on the home page.
  status: "Open to opportunities",
  /** The four facts under the name on the home page and at the top of /cv. */
  facts: [
    { label: "Now", text: "MSc Biorobotics, University of Bristol" },
    { label: "Degree", text: "BEng Robotics, First Class, UWE" },
    { label: "Research", text: "Paper submitted to ICSR 2026" },
    { label: "Award", text: "Winner, 2026 Student STEM Awards" },
  ],
  links: [
    { label: "Email" },
    { label: "GitHub", url: "https://github.com/LoganSmithLES" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/les-logan-smith/" },
    { label: "ORCID", url: "https://orcid.org/0009-0008-8788-3606" },
  ] as ProfileLink[],

  honors: [
    { kind: "Degree", text: "First Class Honours, BEng Robotics, UWE" },
    { kind: "Award", text: "Winner, 2026 Student STEM Awards" },
    { kind: "Scholarship", text: "Think Big Career Accelerator Scholarship, University of Bristol" },
    { kind: "Elected role", text: "International Officer, UWE Students' Union" },
  ],

  skills: [
    { category: "Programming", items: ["Python", "C++", "C", "MATLAB", "TypeScript"] },
    { category: "Robotics & AI", items: ["NAOqi / Pepper / NAO", "ROS", "Control systems", "LLM integration", "Human-robot interaction"] },
    { category: "Vision & Embedded", items: ["Computer vision", "Raspberry Pi", "ESP32 / Arduino", "Pixy2", "BLE / MQTT"] },
    { category: "Making", items: ["SolidWorks", "3D printing", "Electronics", "LaTeX", "Git"] },
  ] as SkillGroup[],

  experience: [
    {
      id: "exp-su",
      company: "UWE Students' Union",
      role: "Elected International Officer, Lead School Representative, PAL Leader",
      dates: "2022–2026",
      bullets: [
        "Won the student union election for International Officer, representing the international student body.",
        "As Lead School Representative, carried student feedback into course design and staff-student liaison.",
        "As a Peer Assisted Learning (PAL) Leader, ran study sessions for fellow robotics students.",
        // TODO: add a specific initiative or outcome from these roles.
      ],
    },
    // TODO: add internships, research placements and part-time roles here
    // (same shape as the entry above).
  ] as ExperienceEntry[],

  projects: [
    {
      id: "proj-pepper",
      name: "Contextual AI Visual Prompts for Social HRI",
      summary: "A Pepper robot that draws pictures of what you're talking about, live.",
      description:
        "Final-year dissertation. A real-time pipeline links Pepper's speech and gestures to GPT-4o dialogue and on-the-fly image generation, shown on the robot's tablet, to test whether contextual pictures keep a conversation going better than speech alone or stock images.",
      highlights: [
        "Asynchronous orchestration so the robot never 'freezes' while cloud AI responds, with timed fallbacks",
        "Three-condition within-subjects pilot (9 sessions) plus a public attitudes survey (N = 30)",
        "AI images rated highest for topic match and conversational support; speech-only felt most natural",
      ],
      tech: ["Python", "Pepper / NAOqi", "GPT-4o", "OpenAI Images", "Choregraphe"],
      link: "https://github.com/LoganSmithLES/pepper-engagement-dissertation",
      linkLabel: "Code",
      featured: true,
      status: "Submitted to ICSR 2026",
    },
    {
      id: "proj-statue",
      name: "Colour-Reading LED Sculpture",
      summary: "An art installation that lights up in the colours visitors are wearing.",
      description:
        "Embedded vision for an artist's exhibition piece. A Pixy2 camera on a Raspberry Pi reads the colour of each visitor's top and splits a WLED LED strip between them in exact shares; the colours travel faster the more people dance, and brighten with crowd noise. The sculpture and its concept are the artist's; I built the vision and lighting control.",
      // TODO: once the artist is happy to be named, credit and link them here.
      highlights: [
        "Runs unattended for hours with no network: boot self-checks, camera watchdog, automatic room re-calibration",
        "A 'black box' event recorder made it possible to debug false triggers after each test session",
        "Tuned against real recordings so an empty room stays dark: reflections and lighting changes don't count as people",
      ],
      tech: ["Python", "C++", "Raspberry Pi", "Pixy2", "WLED", "Computer vision"],
      image: "images/statue-led-clumps.jpg",
      imageAlt: "Simulated LED output: three visitors' colours sharing a 60-LED strip in exact thirds, time running downwards",
      featured: true,
      status: "Exhibition build",
    },
    {
      id: "proj-arm",
      name: "Automated Test-Tube Handling Arm",
      summary: "A teach-and-replay robotic arm for lab automation.",
      description:
        "Group Design & Integration Project: an ESP32-driven arm with a custom 3D-printed gripper that moves sealed test tubes between racks, with Bluetooth teleoperation, waypoint teaching and safety-aware motion control.",
      highlights: [
        "Heartbeat monitoring disarms the servos if the link drops",
        "Smoothed motion profiles to limit mechanical stress",
        "Scored 88%, the top mark in the cohort",
      ],
      tech: ["C++", "ESP32", "Arduino", "BLE", "SolidWorks"],
      link: "https://github.com/LoganSmithLES/GroupDesignAndIntegrationProject",
      linkLabel: "Code",
      featured: true,
      status: "Top mark in cohort",
    },
    {
      id: "proj-nao",
      name: "NAO Remote Control Experiments",
      summary: "Driving a humanoid robot over the network, two ways.",
      description:
        "Compared raw TCP sockets with MQTT publish/subscribe for triggering NAOqi actions (speech, head and body movement) remotely instead of running code on the robot.",
      tech: ["Python", "NAOqi", "MQTT", "TCP sockets"],
      link: "https://github.com/LoganSmithLES/NAO-Robot-Socket-Test",
      linkLabel: "Code",
    },
    {
      id: "proj-site",
      name: "This Site (and a Moon)",
      summary: "A privacy-first portfolio with a small, round, walkable moon.",
      description:
        "React + TypeScript with a lazy-loaded Three.js / Rapier physics scene: a 46 m moon with spherical gravity, a day/night cycle, a lunar rover, NASA imagery and hidden film references. No cookies, no trackers, a strict content-security policy, and it degrades gracefully on phones and older hardware.",
      tech: ["TypeScript", "React", "Three.js", "Rapier physics", "Tailwind"],
      link: "https://github.com/LoganSmithLES",
      linkLabel: "GitHub",
      play: "/mission",
      playLabel: "Walk the moon",
    },
    {
      id: "proj-miner",
      name: "Miner's Treasure Hunt",
      summary: "A console adventure game written in C.",
      description:
        "Navigate a 12×12 mine, collect and trade ores, manage inventory and upgrades, and beat the leaderboard. The rules are ported to TypeScript so it plays on this site.",
      tech: ["C", "CMake", "TypeScript"],
      link: "https://github.com/LoganSmithLES/MinersTreasureHunt",
      linkLabel: "Code",
      play: "/games/miner",
      playLabel: "Play it",
    },
  ] as ProjectEntry[],

  education: [
    {
      id: "edu-msc",
      school: "University of Bristol",
      credential: "MSc Biorobotics",
      dates: "2026 to now",
      details: "Russell Group university. Think Big Career Accelerator Scholarship.",
    },
    {
      id: "edu-beng",
      school: "University of the West of England (UWE)",
      credential: "BEng (Hons) Robotics, First Class",
      dates: "2022–2026",
      details:
        "Highlights: Group Design & Integration Project (88%), Signal Theory (89%), Human-Robot Interaction Technologies (80%), Robot Control Systems (79%). Dissertation submitted to ICSR 2026.",
    },
  ] as EducationEntry[],
};

// ---------------------------------------------------------------------------
// GAME MODE: fact "transmissions" the player recovers from beacons on the moon.
// ---------------------------------------------------------------------------
export interface Transmission {
  id: string;
  title: string;
  body: string;
}

const project = (id: string) => profile.projects.find((p) => p.id === id)!;

export const transmissions: Transmission[] = [
  { id: "t-role", title: "Identity", body: `${profile.name}, ${profile.role.replace(", ", " and ")}. ${profile.tagline}` },
  { id: "t-skill-1", title: "Skill log: programming", body: profile.skills[0].items.join(" · ") },
  { id: "t-skill-2", title: "Skill log: robotics & AI", body: profile.skills[1].items.join(" · ") },
  { id: "t-exp-1", title: "Mission log: student union", body: profile.experience[0].bullets[0] },
  { id: "t-proj-1", title: "Payload: Pepper + GPT-4o", body: project("proj-pepper").description },
  { id: "t-proj-2", title: "Payload: LED sculpture", body: project("proj-statue").description },
  { id: "t-proj-3", title: "Payload: robotic arm", body: project("proj-arm").description },
  { id: "t-edu", title: "Training record", body: `${profile.education[1].credential}, ${profile.education[1].school}. Now: ${profile.education[0].credential}, ${profile.education[0].school}.` },
  { id: "t-contact", title: "Comms channel", body: "Transmission received. Head back to mission control and say hello — links are in the header." },
];
