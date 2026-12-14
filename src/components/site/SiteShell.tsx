/**
 * Shared frame for every non-3D page: header, the routed page, footer, and
 * the site's easter-egg machinery (Secrets).
 *
 * Also handles scrolling: links like "/#projects" scroll to that section
 * (after the home page has rendered), and plain page changes start at the top.
 */
import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import Secrets from "./Secrets";

function useScrollOnNavigate() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    // Pages load lazily, so the target section may not exist yet: look for
    // it every 50 ms for up to 3 s, then scroll to it once it's there.
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    let timer = 0;
    const find = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth" });
      else if (++tries < 60) timer = window.setTimeout(find, 50);
    };
    find();
    return () => clearTimeout(timer);
  }, [pathname, hash]);
}

export default function SiteShell() {
  useScrollOnNavigate();

  return (
    <div className="relative flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-red focus:px-4 focus:py-3 focus:text-white"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Secrets />
    </div>
  );
}
