/**
 * CREDITS. Everyone whose work this site uses, borrows a method from, or
 * tips its hat to. Shown on the privacy & credits page.
 *
 * Rule of thumb: if something here wasn't made from scratch by me, it gets a
 * line. When you add an asset, a library, an algorithm from a paper, or an
 * homage, add its credit in the same commit. Links are https only.
 */

export interface Credit {
  what: string;
  who: string;
  /** Country or countries, for the "from all over" flavour. Optional. */
  where?: string;
  /** Licence or status, where one applies. */
  licence?: string;
  href?: string;
}

/** Pictures, textures and data files shipped with the site. */
export const ASSETS: Credit[] = [
  { what: "Milky Way sky", who: "NASA Goddard Scientific Visualization Studio, Deep Star Maps 2020", where: "USA", licence: "Public domain", href: "https://svs.gsfc.nasa.gov/4851" },
  { what: "Moon colour map", who: "NASA Scientific Visualization Studio, CGI Moon Kit (Lunar Reconnaissance Orbiter data)", where: "USA", licence: "Public domain", href: "https://svs.gsfc.nasa.gov/4720" },
  { what: "Earth", who: "NASA Earth Observatory, Blue Marble: Next Generation", where: "USA", licence: "Public domain", href: "https://science.nasa.gov/earth/earth-observatory/collections/blue-marble/" },
  { what: "Regolith texture", who: "Poly Haven, dry_ground_rocks (desaturated)", where: "South Africa", licence: "CC0", href: "https://polyhaven.com/a/dry_ground_rocks" },
  { what: "Land outlines on both maps", who: "Natural Earth, via the world-atlas package", licence: "Public domain", href: "https://www.naturalearthdata.com/" },
  { what: "Space station orbital elements", who: "CelesTrak (T. S. Kelso), from US Space Force tracking", where: "USA", licence: "Public data", href: "https://celestrak.org/" },
  { what: "Voyager positions and velocities", who: "NASA JPL Horizons system", where: "USA", licence: "Public data", href: "https://ssd.jpl.nasa.gov/horizons/" },
  { what: "Brand icons", who: "Simple Icons", licence: "CC0", href: "https://simpleicons.org/" },
];

/** Mathematics and ideas the site's own code is built on. */
export const METHODS: Credit[] = [
  { what: "The robot arm's inverse kinematics (FABRIK)", who: "Andreas Aristidou and Joan Lasenby, Graphical Models 73(5), 2011", where: "Cyprus, UK", href: "https://doi.org/10.1016/j.gmod.2011.05.003" },
  { what: "Where the planets are (Kepler's equation)", who: "Johannes Kepler, Astronomia Nova, 1609", where: "Germany" },
  { what: "Orbital elements for Earth and Mars", who: "E. Myles Standish, NASA Jet Propulsion Laboratory", where: "USA", href: "https://ssd.jpl.nasa.gov/planets/approx_pos.html" },
  { what: "The Moon's position and phase", who: "The Astronomical Almanac (USNO and HM Nautical Almanac Office), and Jean Meeus, Astronomical Algorithms", where: "USA, UK, Belgium" },
  { what: "The maps' Equal Earth projection", who: "Bojan Šavrič, Tom Patterson and Bernhard Jenny, 2018", where: "Slovenia, USA, Switzerland", href: "https://doi.org/10.1080/13658816.2018.1504949" },
  { what: "The idea of a \"now\" page", who: "Derek Sivers", href: "https://nownownow.com/about" },
];

/** Things the moon mission and the site's secrets nod to. Built from simple shapes; no copyrighted assets. */
export const HOMAGES: Credit[] = [
  { what: "The capsule in the crater", who: "A Trip to the Moon, Georges Méliès, 1902", where: "France" },
  { what: "The chequered rocket", who: "Destination Moon and Explorers on the Moon, Hergé, 1950 to 1954", where: "Belgium" },
  { what: "The monolith", who: "2001: A Space Odyssey, Stanley Kubrick and Arthur C. Clarke, 1968", where: "UK, USA" },
  { what: "The wedge of cheese", who: "A Grand Day Out, Nick Park and Aardman Animations, 1989", where: "UK" },
  { what: "The robot with a screen for a face", who: "Moon, Duncan Jones, 2009", where: "UK" },
  { what: "The prism", who: "The Dark Side of the Moon, Pink Floyd, 1973; sleeve by Hipgnosis and George Hardie", where: "UK" },
  { what: "The little rover on the far side", who: "Chang'e 4 and Yutu-2, China National Space Administration, 2019", where: "China" },
  { what: "The golf ball, the plaque and the lander", who: "The crews and engineers of Apollo 11, 14 and 17, NASA, 1969 to 1972", where: "USA" },
  { what: "A four-digit alarm you can set off", who: "The Apollo guidance software, by Margaret Hamilton's team at the MIT Instrumentation Laboratory", where: "USA" },
  { what: "A certain cheat code", who: "Kazuhisa Hashimoto, for Gradius, Konami, 1986", where: "Japan" },
];

export const TYPEFACES: Credit[] = [
  { what: "Archivo (headings)", who: "Héctor Gatti and Omnibus-Type", where: "Argentina", licence: "SIL Open Font License", href: "https://www.omnibus-type.com/fonts/archivo/" },
  { what: "IBM Plex Sans and Mono (text, numbers)", who: "Mike Abbink at IBM, with Bold Monday", where: "USA, Netherlands", licence: "SIL Open Font License", href: "https://www.ibm.com/plex/" },
  { what: "Newsreader (long reads, italics)", who: "Production Type", where: "France", licence: "SIL Open Font License", href: "https://github.com/productiontype/Newsreader" },
];

/** Open-source software the site is built with (all permissively licensed; self-hosted, nothing loaded from a CDN). */
export const SOFTWARE: Credit[] = [
  { what: "React and React Router", who: "Meta, Remix and contributors", licence: "MIT", href: "https://react.dev/" },
  { what: "three.js", who: "Ricardo Cabello (mrdoob) and contributors", where: "Spain", licence: "MIT", href: "https://threejs.org/" },
  { what: "react-three-fiber, drei and zustand", who: "Poimandres", licence: "MIT", href: "https://pmnd.rs/" },
  { what: "Rapier physics", who: "Dimforge", where: "France", licence: "Apache 2.0", href: "https://rapier.rs/" },
  { what: "Motion (framer-motion)", who: "Matt Perry and contributors", licence: "MIT", href: "https://motion.dev/" },
  { what: "d3-geo, topojson and world-atlas", who: "Mike Bostock and contributors", where: "USA", licence: "ISC", href: "https://d3js.org/d3-geo" },
  { what: "react-markdown and remark", who: "The unified collective", licence: "MIT", href: "https://unifiedjs.com/" },
  { what: "Tailwind CSS", who: "Tailwind Labs", licence: "MIT", href: "https://tailwindcss.com/" },
  { what: "Vite and TypeScript", who: "Evan You and VoidZero, Microsoft, and contributors", licence: "MIT / Apache 2.0", href: "https://vite.dev/" },
  { what: "Fontsource", who: "The Fontsource maintainers", licence: "MIT", href: "https://fontsource.org/" },
];
