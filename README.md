# Logan Smith

Robotics engineer, MSc Biorobotics student at the University of Bristol, and game developer in my spare time. This is the code for my website.

**[logansmithles.github.io/portfolio](https://logansmithles.github.io/portfolio/)**

![Logan Smith, in large type beside the Moon](public/og.jpg)

## What's on it

- **Work.** Robotics projects, each with a diagram of how the system fits together: a Pepper robot that draws pictures of what you're talking about, the vision and lighting for an interactive LED sculpture, and a teach-and-replay arm for moving test tubes.
- **Research.** My ICSR 2026 submission, and a reading list on muscle-powered robots with one-click BibTeX.
- **CV.** A printable CV built from the same data as the rest of the site, so it never goes out of date.
- **Notes.** A small Markdown blog with an RSS feed, instead of a social media account.
- **Games.** *Moon Mission*, a small round moon in 3D that you can walk all the way around, and *Miner's Treasure Hunt*, my C console game, playable in the browser.
- **Live.** Tonight's Moon, where the space station is, how far away Voyager 1 is and how long a signal takes to reach Mars, all worked out in your browser.

## Under the hood

- **A moon you can walk around.** Gravity points at the centre of a 46 m sphere (Rapier physics), so walking in a straight line brings you back to where you started: about 290 m, or 80 seconds on foot.
- **The robot arm** at the top of the home page follows your pointer using FABRIK inverse kinematics (Aristidou and Lasenby, 2011), solved every frame. It also works with the arrow keys.
- **Space trackers with no API calls.** The Moon comes from the Astronomical Almanac's low-precision formulas, the planets from Keplerian elements, and the station from orbital elements fetched when the site is built. The results were checked against NASA JPL Horizons.
- **Miner's Treasure Hunt** keeps the C game's rules as a pure state machine (one key in, the next game state out), so it can be tested without a screen.
- **Scroll-driven animation** with framer-motion, and a still version of everything for visitors who ask for reduced motion.
- **Drafts never ship.** Blog posts marked as drafts are left out of the build entirely, not just hidden.

## Privacy

The site collects nothing: no cookies, no browser storage, no analytics, no trackers, no forms and no requests to other sites. Fonts are self-hosted, outside services are plain links, and a strict Content-Security-Policy blocks everything else. Every deploy runs [`scripts/privacy-check.mjs`](scripts/privacy-check.mjs), which fails the build if any of that stops being true. The [privacy page](https://logansmithles.github.io/portfolio/privacy) runs the same check live, in your own browser.

## Built with

React 19, TypeScript, Vite, Tailwind CSS 4, React Router, framer-motion, three.js with react-three-fiber, Rapier physics and d3-geo. GitHub Actions builds the site and deploys it to GitHub Pages.

## Running it

```bash
npm install
npm run dev
```

Then open <http://localhost:5173/portfolio/>. `npm run build` makes the production site in `dist/`, and `npm run check:privacy` checks it.

## Moon controls

| Keyboard | Touch | |
|---|---|---|
| WASD or arrows | joystick | walk, or drive the rover |
| Shift | push the joystick to the edge | run |
| Space | JUMP | jump |
| E | USE | data beacons, the record player and other finds |
| F | GRAB | pick up and throw rocks |
| R | RIDE | get in or out of the rover |
| L | LIGHT | helmet lamp |

A gamepad works too.

## Credits

Moon, Earth and Milky Way imagery from NASA (public domain), regolith texture from Poly Haven (CC0), map data from Natural Earth, and the typefaces Archivo, IBM Plex and Newsreader (SIL Open Font License). The full list, including the papers, people and films the site nods to, is on the [credits page](https://logansmithles.github.io/portfolio/privacy#credits).

## Reusing this

The code is public so you can read it. It doesn't have an open-source licence, so please ask before reusing it. The words, drawings and games are mine; everything made by someone else keeps its own licence (see the credits).
