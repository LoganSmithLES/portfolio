/**
 * Switches between the site and the 3D moon mission.
 * It's a real link, so the mission has its own shareable URL (/mission)
 * and the browser back button behaves as expected. On the site it's a small
 * turning moon with a label; in the mission, a "back to site" link.
 */
import { Link, useLocation } from "react-router-dom";
import { MoonGlyph } from "./site/glyphs";

export default function ModeToggleButton({ compact = false }: { compact?: boolean }) {
  const inMission = useLocation().pathname.startsWith("/mission");

  if (inMission) {
    return (
      <Link to="/" className="hud-btn hud-box text-red">
        <span className="arrow">←</span> Back to site
      </Link>
    );
  }

  return (
    <Link to="/mission" className="group inline-flex items-center gap-2.5 text-[14px] font-medium text-ink" aria-label="Land on the moon: open the 3D mission">
      <MoonGlyph className="h-6 w-6 transition-transform duration-500 group-hover:scale-125" />
      {/* Phones get the short version so the header fits on one row. */}
      <span className="transition-colors group-hover:text-red">
        <span className={compact ? "hidden sm:inline" : ""}>Land on the </span>moon
      </span>
    </Link>
  );
}
