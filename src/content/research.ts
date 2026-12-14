/**
 * RESEARCH: my own papers, and the papers I've been reading.
 *
 * Every reading-list entry below was checked against Crossref (title,
 * authors, journal, volume, article number, DOI) when I used it for my MSc
 * biorobotics blog post in autumn 2026. Links go to doi.org, which forwards
 * to the publisher; nothing is embedded or fetched by this site.
 *
 * TO ADD A PAPER: copy an entry, keep `authors` as "Surname, Given" strings
 * (that's what the BibTeX "Cite" button uses), and put the newest first.
 * `gist` is one plain sentence on what the paper did; `note` is optional and
 * is my own take, shown in italics.
 */

export interface Paper {
  id: string;
  title: string;
  /** "Surname, Given names" */
  authors: string[];
  journal: string;
  year: number;
  volume?: string;
  issue?: string;
  /** Article number or page range. */
  article?: string;
  doi?: string;
  /** What the paper did, in one plain sentence. */
  gist: string;
  /** My own take (optional). */
  note?: string;
  openAccess?: boolean;
  topic: string;
  /** Internal link instead of a DOI (only the joke paper uses this). */
  href?: string;
  /** Marks the one paper that isn't one. */
  joke?: boolean;
}

export interface Publication {
  id: string;
  title: string;
  venue: string;
  status: string;
  summary: string;
  links: { label: string; url: string }[];
}

// TODO: swap in the exact submitted title and co-authors once my supervisor
// is happy for them to be public.
export const publications: Publication[] = [
  {
    id: "pub-icsr-2026",
    title: "Contextual AI visual prompts for social human-robot interaction",
    venue: "International Conference on Social Robotics (ICSR) 2026",
    status: "Submitted",
    summary:
      "A Pepper robot that generates pictures of what you're talking about, live, tested against speech alone and stock images to see what keeps a conversation going. From my BEng dissertation.",
    links: [{ label: "Code", url: "https://github.com/LoganSmithLES/pepper-engagement-dissertation" }],
  },
];

const MUSCLE = "Muscle-powered robots";

export const reading: Paper[] = [
  {
    id: "balciunaite2026",
    title: "Co-optimized volumetric muscle design for large dynamic deformations in versatile biohybrid robots",
    authors: ["Balciunaite, Aiste", "Michelis, Mike Y.", "Filippi, Miriam", "Paniagua, Pablo", "Yasa, Oncay", "Katzschmann, Robert K."],
    journal: "Nature Communications",
    year: 2026,
    volume: "17",
    issue: "1",
    article: "10732",
    doi: "10.1038/s41467-026-77655-1",
    gist: "Designs the muscle's 3D shape and the robot's body together, by optimisation, to get much larger movements out of the same tissue.",
    openAccess: true,
    topic: MUSCLE,
  },
  {
    id: "mitsui2026",
    title: "Load-programmable training platform for load-response characterization of engineered skeletal muscle tissue",
    authors: ["Mitsui, Ryo", "Gao, Xuankai", "Morimoto, Yuya"],
    journal: "Biofabrication",
    year: 2026,
    volume: "18",
    issue: "2",
    article: "025043",
    doi: "10.1088/1758-5090/ae6c5e",
    gist: "A rig that sets how hard lab-grown muscle has to work while it grows, to measure how it responds to training.",
    topic: MUSCLE,
  },
  {
    id: "li2026",
    title: "Biohybrid actuators in compact arrangement with embedded X electrode",
    authors: ["Li, Tingyu", "Nie, Minghao", "Takeuchi, Shoji"],
    journal: "Advanced Robotics Research",
    year: 2026,
    volume: "2",
    issue: "2",
    article: "e202500063",
    doi: "10.1002/adrr.202500063",
    gist: "Packs muscle actuators close together, with an X-shaped electrode built in to stimulate them.",
    topic: MUSCLE,
  },
  {
    id: "castro2026",
    title: "Biohybrid tendons enhance the power-to-weight ratio and modularity of muscle-powered robots",
    authors: [
      "Castro, Nicolas",
      "Heisser, Ronald",
      "Bawa, Maheera",
      "Aymon, Bastien",
      "Wu, Sarah",
      "Marschner, Annika",
      "Kohli, Sonika",
      "Bu, Angel",
      "Rosado, Laura",
      "Culpepper, Martin",
      "Zhao, Xuanhe",
      "Raman, Ritu",
    ],
    journal: "Advanced Science",
    year: 2026,
    volume: "13",
    issue: "15",
    article: "e12680",
    doi: "10.1002/advs.202512680",
    gist: "Adds artificial tendons between muscle and skeleton, so the same muscle moves more and parts can be swapped around.",
    openAccess: true,
    topic: MUSCLE,
  },
  {
    id: "chen2026",
    title: "Fast-swimming biohybrid OstraBot with self-trained high-strength muscles",
    authors: ["Chen, Pengyu", "Wang, Xuchen", "Zhou, Jinrun", "Tan, Yu Jun"],
    journal: "Nature Communications",
    year: 2026,
    volume: "17",
    issue: "1",
    article: "2246",
    doi: "10.1038/s41467-026-70259-9",
    gist: "A swimming robot whose lab-grown muscles train themselves stronger, the way exercise does.",
    openAccess: true,
    topic: MUSCLE,
  },
  {
    id: "ren2025",
    title: "Biohybrid hand actuated by multiple human muscle tissues",
    authors: ["Ren, Xinzhu", "Morimoto, Yuya", "Takeuchi, Shoji"],
    journal: "Science Robotics",
    year: 2025,
    volume: "10",
    issue: "99",
    article: "eadr5512",
    doi: "10.1126/scirobotics.adr5512",
    gist: "An 18 cm, five-finger hand moved by bundles of thin lab-grown human muscle, grown flat and then rolled up like sushi.",
    note: "The anchor paper for my MSc blog post. The closest thing yet to breaking the size ceiling on muscle-powered robots.",
    topic: MUSCLE,
  },
  {
    id: "wang2025",
    title: "Microalgae empower skeletal muscle via increased force production and viability",
    authors: ["Wang, Xiang", "Schirmer, Claire", "Totter, Elena", "Schuerle, Simone"],
    journal: "Science Advances",
    year: 2025,
    volume: "11",
    issue: "29",
    article: "eadw5786",
    doi: "10.1126/sciadv.adw5786",
    gist: "Mixing living microalgae into lab-grown muscle made it pull harder and stay alive longer.",
    openAccess: true,
    topic: MUSCLE,
  },
  {
    id: "morita2025",
    title: "Tetanus-driven biohybrid multijoint robots powered by muscle rings with enhanced contractile force",
    authors: ["Morita, Tomohiro", "Nie, Minghao", "Takeuchi, Shoji"],
    journal: "Science Advances",
    year: 2025,
    volume: "11",
    issue: "29",
    article: "eadu9962",
    doi: "10.1126/sciadv.adu9962",
    gist: "Rings of muscle, driven by sustained (tetanic) stimulation, that pull harder and power robots with several joints.",
    openAccess: true,
    topic: MUSCLE,
  },
  {
    id: "kawai2024",
    title: "Perforation-type anchors inspired by skin ligament for robotic face covered with living skin",
    authors: ["Kawai, Michio", "Nie, Minghao", "Oda, Haruka", "Takeuchi, Shoji"],
    journal: "Cell Reports Physical Science",
    year: 2024,
    volume: "5",
    issue: "7",
    article: "102066",
    doi: "10.1016/j.xcrp.2024.102066",
    gist: "How to keep living skin attached to a robot face as it moves: anchors copied from the ligaments under real skin.",
    openAccess: true,
    topic: MUSCLE,
  },
  {
    id: "morimoto2018",
    title: "Biohybrid robot powered by an antagonistic pair of skeletal muscle tissues",
    authors: ["Morimoto, Yuya", "Onoe, Hiroaki", "Takeuchi, Shoji"],
    journal: "Science Robotics",
    year: 2018,
    volume: "3",
    issue: "18",
    article: "eaat4440",
    doi: "10.1126/scirobotics.aat4440",
    gist: "Two muscles pulling against each other, like a biceps and triceps, so a robot joint can bend both ways.",
    topic: MUSCLE,
  },
  {
    id: "ricotti2017",
    title: "Biohybrid actuators for robotics: A review of devices actuated by living cells",
    authors: [
      "Ricotti, Leonardo",
      "Trimmer, Barry",
      "Feinberg, Adam W.",
      "Raman, Ritu",
      "Parker, Kevin K.",
      "Bashir, Rashid",
      "Sitti, Metin",
      "Martel, Sylvain",
      "Dario, Paolo",
      "Menciassi, Arianna",
    ],
    journal: "Science Robotics",
    year: 2017,
    volume: "2",
    issue: "12",
    article: "eaaq0495",
    doi: "10.1126/scirobotics.aaq0495",
    gist: "The review that maps the field: the ways people had used living cells to move machines, up to 2017.",
    topic: MUSCLE,
  },
  {
    id: "smith2026moon",
    title: "On walking round very small moons",
    authors: ["Smith, Logan"],
    journal: "Proceedings of the Moon",
    year: 2026,
    volume: "1",
    issue: "1",
    article: "1",
    gist: "Shows that a moon with a 46 m radius can be walked round in about 80 seconds, and that you end up back where you started. n = 1.",
    note: "Not peer reviewed. Not even close.",
    topic: "Field work",
    href: "/mission",
    joke: true,
  },
];

/** "Ren, Morimoto & Takeuchi" / "Castro et al." */
export function shortAuthors(authors: string[]): string {
  const surnames = authors.map((a) => a.split(",")[0]);
  if (surnames.length === 1) return surnames[0];
  if (surnames.length <= 3) return `${surnames.slice(0, -1).join(", ")} & ${surnames[surnames.length - 1]}`;
  return `${surnames[0]} et al.`;
}

/** BibTeX for the "Cite" button. */
export function bibtex(p: Paper): string {
  const key = `${p.authors[0].split(",")[0].toLowerCase().replace(/[^a-z]/g, "")}${p.year}${p.title.split(" ")[0].toLowerCase().replace(/[^a-z]/g, "")}`;
  const fields: [string, string | undefined][] = [
    ["author", p.authors.join(" and ")],
    ["title", `{${p.title}}`],
    ["journal", p.journal],
    ["year", String(p.year)],
    ["volume", p.volume],
    ["number", p.issue],
    ["pages", p.article],
    ["doi", p.doi],
    ["note", p.joke ? "Not peer reviewed. Please do not cite." : undefined],
  ];
  const body = fields
    .filter(([, v]) => v)
    .map(([k, v]) => `  ${k} = {${v}}`)
    .join(",\n");
  return `@article{${key},\n${body}\n}`;
}
