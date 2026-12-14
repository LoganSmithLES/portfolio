/**
 * Top-level routes.
 *
 *   /             the home page: work, experience, research, games, contact
 *   /about        the personal side: intro, now, reading pile, travel map
 *   /cv           a printable one-page CV built from the same data
 *   /blog         the notes index        /blog/:slug  a single post
 *   /research     my papers and the reading list
 *   /games        games, Steam links and the dev log
 *   /games/miner  Miner's Treasure Hunt, my C console game, playable in the browser
 *   /live         live space trackers, computed in the browser
 *   /support      donations (link-out only) and supporters
 *   /shop         merch (link-out only; listed in content/shop.ts)
 *   /privacy      privacy policy (incl. cookies) + asset credits
 *   /terms        terms of use, incl. buying and refunds
 *   /mission      the 3D moon (lazy-loaded so the rest of the site stays light)
 *
 * GitHub Pages serves 404.html (a copy of index.html, see vite.config.ts) for
 * unknown paths, which is how these deep links keep working after a refresh.
 */
import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import SiteShell from "./components/site/SiteShell";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import MissionGate from "./components/game/MissionGate";

// Only the home page ships in the first download. Every other page, the
// Markdown renderer and the 3D engine load when they're first visited.
const GameLayout = lazy(() => import("./components/game/GameLayout"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage"));
const BlogIndexPage = lazy(() => import("./pages/BlogIndexPage"));
const ResearchPage = lazy(() => import("./pages/ResearchPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const CvPage = lazy(() => import("./pages/CvPage"));
const GamesPage = lazy(() => import("./pages/GamesPage"));
const LivePage = lazy(() => import("./pages/LivePage"));
const MinerPage = lazy(() => import("./pages/MinerPage"));
const SupportPage = lazy(() => import("./pages/SupportPage"));
const ShopPage = lazy(() => import("./pages/ShopPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));

/** Wraps a lazily loaded page; the blank holder keeps the footer from jumping up while it arrives. */
function page(element: ReactNode) {
  return <Suspense fallback={<div className="min-h-[70vh]" />}>{element}</Suspense>;
}

function GameLoading() {
  return (
    <div className="force-night flex h-dvh w-screen items-center justify-center bg-bg">
      <p className="serif animate-pulse-soft text-[1.2rem] italic text-ink-2">Suiting up…</p>
    </div>
  );
}

const router = createBrowserRouter(
  [
    {
      element: <SiteShell />,
      children: [
        { path: "/", element: <HomePage /> },
        { path: "/blog", element: page(<BlogIndexPage />) },
        { path: "/blog/:slug", element: page(<BlogPostPage />) },
        { path: "/research", element: page(<ResearchPage />) },
        { path: "/about", element: page(<AboutPage />) },
        { path: "/cv", element: page(<CvPage />) },
        { path: "/games", element: page(<GamesPage />) },
        { path: "/games/miner", element: page(<MinerPage />) },
        { path: "/live", element: page(<LivePage />) },
        { path: "/support", element: page(<SupportPage />) },
        { path: "/shop", element: page(<ShopPage />) },
        { path: "/privacy", element: page(<PrivacyPage />) },
        { path: "/terms", element: page(<TermsPage />) },
        { path: "*", element: <NotFoundPage /> },
      ],
    },
    {
      path: "/mission",
      element: (
        <MissionGate>
          <Suspense fallback={<GameLoading />}>
            <GameLayout />
          </Suspense>
        </MissionGate>
      ),
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, "") }
);

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  );
}
