# Logan Smith — Robotics, Games & a Small Round Moon

A privacy-first personal site, designed like an engineering drawing set:
numbered sheets, hairline frames, dimension lines, system diagrams and a
title-block footer, in a graphite "night" theme or a drafting-paper "paper"
theme. It has the work (projects, skills, education), a Markdown blog with an
RSS feed (instead of a social-media account), a games page, a support page,
and a lazy-loaded 3D moon mission: a 46 m moon with spherical gravity you can
walk or drive all the way round, a day/night cycle, a navigation globe,
bootprints and tyre tracks, a laser, and nine hidden film/history references.

**Stack:** React 19 · TypeScript · Vite · Tailwind v4 · React Router ·
Three.js via react-three-fiber/drei · Rapier physics · zustand · framer-motion.

## Run it locally

```bash
npm install
npm run dev
```

Open <http://localhost:5173/portfolio/> (the `/portfolio/` base path matches
GitHub Pages). Other scripts: `npm run build`, `npm run preview` (serves the
production build, including its security policy), `npm run lint`.

## Editing content

| What | Where |
|---|---|
| Name, bio, projects, skills, education, stats, "Now" panel, travel pins | [`src/content/profile.ts`](src/content/profile.ts) |
| Donation link, where support goes, supporters list | `donation` / `supporters` in `profile.ts` |
| Games, Steam and itch.io links | `gamedev` in `profile.ts` |
| System diagrams on the project sheets | [`src/content/diagrams.ts`](src/content/diagrams.ts) |
| Blog posts | [`src/content/blog/`](src/content/blog) — one Markdown file per post |
| Easter-egg texts in the moon mission | [`src/content/easterEggs.ts`](src/content/easterEggs.ts) |
| Site URL, social links | [`src/site.config.ts`](src/site.config.ts) |

### Writing a blog post

1. Copy `src/content/blog/_template.md` to `src/content/blog/your-post-name.md`
   (the file name becomes the URL: `/blog/your-post-name`).
2. Fill in the header (`title`, `date: YYYY-MM-DD`, `summary`, `tags`).
3. Write in Markdown. Images go in `public/images/blog/`.
4. Keep `draft: true` while writing — drafts appear in `npm run dev` with a
   badge, but never on the live site or in the RSS feed.
5. Set `draft: false`, commit and push. The site and `rss.xml` rebuild automatically.

## Privacy & security

The site collects nothing — see the live `/privacy` page. How that's enforced:

- **No third parties:** fonts are bundled (Fontsource) rather than loaded from
  Google; no analytics, embeds, cookies, `localStorage` or forms. The
  Night/Paper switch only sets an attribute on the page for the current visit.
- **Links, not widgets:** Steam, itch.io and the donation provider are plain
  outbound links, so visitors' browsers only contact them on click.
- **Content-Security-Policy** (production only, injected by `vite.config.ts`):
  scripts may only come from the site itself; the one exception is
  `wasm-unsafe-eval`, which the physics engine needs to run WebAssembly.
- **`referrer: no-referrer`** and `rel="noopener noreferrer"` on every outbound link.
- **Link safety:** `safeHref()` (`src/lib/safety.ts`) only allows `https:`,
  `mailto:` and site-relative links; Markdown is rendered without raw HTML.
- **Email obfuscation:** the address is stored split/reversed and only
  assembled when someone clicks *Email*.
- **Frame-busting:** the site refuses to render inside another site's iframe.
- **Personal data rules** (top of `profile.ts`): country-level location only,
  no home towns, addresses, phone numbers or student IDs.
- **CI** runs `npm audit` and lint before every deploy; Dependabot opens PRs
  for vulnerable dependencies.

## Device support

- 3D quality adapts per device (`src/lib/device.ts`): phones and low-memory
  machines get a capped pixel ratio, no shadows and fewer particles.
- Touch devices get an on-screen joystick and buttons; pinch to zoom.
- No WebGL → a friendly message instead of the mission; a GPU reset or render
  error → a recoverable error screen, never a blank page.
- `prefers-reduced-motion` turns off the rotating moon and dials, marching
  wires, sprite and glyph animations, scroll reveals and smooth scrolling.

## Moon mission controls

| Key | Touch | Action |
|---|---|---|
| WASD / arrows | joystick | walk (or drive) |
| Shift (hold) | joystick pushed to the edge | run |
| Space | JUMP | jump |
| drag / scroll | drag / pinch | look / zoom |
| E | USE | interact (data modules, easter eggs, record player) |
| F | GRAB | pick up / throw a rock — try the hoop |
| Q (hold) | LASER | helmet laser (pushes rocks) |
| R | RIDE | get in / out of the rover |
| L | LIGHT | helmet lamp (switches on by itself at night) |

Walk in a straight line and you come back where you started (about 290 m:
~70 s walking, ~40 s running). The nav globe counts each lap.
The sun goes round every 20 minutes; Earth stays over the near side.

Dev-only helpers (stripped from production builds): `/mission?spawn=x,z`
starts the astronaut at a map position (see `src/components/game/layout.ts`),
and the browser console has `window.__moon` (live world state) and
`window.__advance(performance.now())` (step one frame by hand).

## Connecting Steam

Everything is a link — no Steam widgets are embedded (they would load Steam's
scripts and cookies for every visitor). In `gamedev` in `profile.ts`:

1. `steamDeveloperUrl` — your Steam developer/publisher page (or profile).
   The "Steam · not connected yet" lamp turns green and links there.
2. A game's `steamUrl` — its store page; a "Wishlist on Steam" button appears.
3. `itchUrl` — optional itch.io page.

Releasing on Steam goes through Steamworks (Steam Direct, a one-off fee per
game); builds and store pages are managed there, not here.

## Deploying to GitHub Pages

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds and
deploys on every push to `main`. One-time setup:

1. Create an empty GitHub repo named `portfolio` (if you pick another name,
   change `basePath` and `url` in `src/site.config.ts`).
2. Push the `main` branch:
   ```bash
   git remote add origin https://github.com/LoganSmithLES/portfolio.git
   git push -u origin main
   ```
3. In the repo: **Settings → Pages → Source → GitHub Actions**.

Deep links like `/portfolio/blog/some-post` work because the build copies
`index.html` to `404.html`.

## Credits

NASA imagery (public domain): Milky Way — NASA/Goddard SVS *Deep Star Maps
2020*; Moon — NASA SVS *CGI Moon Kit*; Earth — NASA Earth Observatory *Blue
Marble: Next Generation*. Regolith texture: Poly Haven `dry_ground_rocks`
(CC0). Map: Natural Earth via `world-atlas`. Fonts: Archivo, IBM Plex Sans,
IBM Plex Mono and Newsreader (SIL OFL, self-hosted). Full list on the
`/privacy` page.
