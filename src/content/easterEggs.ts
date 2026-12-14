/**
 * Hidden film/history references on the moon. Each one is a simple shape
 * built in code (see components/game/EasterEggs.tsx) — homages only, no
 * copyrighted models, images or audio.
 */
export interface EasterEgg {
  id: string;
  title: string;
  body: string;
}

export const easterEggs: EasterEgg[] = [
  {
    id: "monolith",
    title: "TMA-1 — 2001: A Space Odyssey (1968)",
    body: "Kubrick's black monolith, dug out of the crater Tycho. Its sides run 1 : 4 : 9 — the squares of the first three whole numbers. Best not to touch it with bare hands. (You're wearing gloves.)",
  },
  {
    id: "tintin",
    title: "Explorers on the Moon (1954)",
    body: "Hergé landed Tintin, Snowy and Captain Haddock here in a red-and-white chequered rocket — fifteen years before Apollo 11 did it for real.",
  },
  {
    id: "melies",
    title: "A Trip to the Moon (1902)",
    body: "Georges Méliès' capsule from the first great science-fiction film. In the film it lands right in the Man in the Moon's eye. Here, it just made a crater.",
  },
  {
    id: "cheese",
    title: "A Grand Day Out (1989)",
    body: "Wallace and Gromit built a rocket in the basement because they'd run out of cheese — and the Moon is, obviously, made of it. This wedge is now evidence.",
  },
  {
    id: "gerty",
    title: "GERTY — Moon (2009)",
    body: "A nod to the base robot from Duncan Jones' Moon, who talks through a little screen of emoticons. A simple expressive face changes how people treat a robot — which is half of what social-robotics research is about.",
  },
  {
    id: "golf",
    title: "Apollo 14 (1971)",
    body: "Alan Shepard smuggled a golf club head onto Apollo 14 and hit two balls on the Moon. Image analysis decades later suggested the better shot went about 40 yards — not quite 'miles and miles'. Your hoop shots are part of a proud tradition.",
  },
  {
    id: "plaque",
    title: "Tranquility Base (1969)",
    body: "The plaque on the Eagle's ladder reads: “Here men from the planet Earth first set foot upon the Moon, July 1969 A.D. We came in peace for all mankind.”",
  },
  {
    id: "prism",
    title: "The Dark Side of the Moon (1973)",
    body: "There's no permanent dark side. The far side gets just as much sunlight as the near side — watch the terminator sweep across this little moon. It's only “dark” as in unknown: the Moon is tidally locked, so it always shows Earth the same face. Pink Floyd borrowed the phrase for their 1973 album; this prism is a nod to its cover.",
  },
  {
    id: "yutu",
    title: "Chang'e 4 & Yutu-2 (2019)",
    body: "On 3 January 2019 China's Chang'e 4 made the first ever soft landing on the far side, in Von Kármán crater. The far side never faces Earth, so it phoned home through a relay satellite, Queqiao, parked beyond the Moon. Its rover, Yutu-2, was built for three months and kept driving for years.",
  },
];
