/**
 * Night / paper switch: one button showing the sun (go light) or the moon
 * (go dark). It only sets data-theme on <html> for this visit; nothing is
 * written to cookies or storage, so a reload goes back to whatever the
 * visitor's OS prefers (night if it doesn't say).
 *
 * Secret: five clicks in quick succession turn on "LED sculpture mode", the
 * accent colours cycling like the colour-reading sculpture on the work page.
 */
import { useEffect, useRef, useState } from "react";
import { useSecrets } from "../../lib/secrets";

type Theme = "night" | "paper";

const lightQuery = () => window.matchMedia("(prefers-color-scheme: light)");

function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "night" || chosen === "paper") return chosen;
  return lightQuery().matches ? "paper" : "night";
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1Z" strokeLinejoin="round" />
    </svg>
  );
}

export default function ThemeSwitch({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>(currentTheme);
  const clicks = useRef<number[]>([]);
  const find = useSecrets((s) => s.find);

  // Follow the OS setting live until the visitor picks one themselves.
  useEffect(() => {
    const mq = lightQuery();
    const onChange = () => {
      if (!document.documentElement.dataset.theme) setTheme(currentTheme());
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const next = theme === "night" ? "paper" : "night";
    document.documentElement.setAttribute("data-theme", next);
    setTheme(next);

    const now = performance.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 2500), now];
    if (clicks.current.length >= 5) {
      clicks.current = [];
      const root = document.documentElement;
      root.classList.add("disco");
      setTimeout(() => root.classList.remove("disco"), 6000);
      find("disco", "LED sculpture mode. The colours are the visitors'.");
    }
  };

  const label = theme === "night" ? "Switch to the light theme" : "Switch to the dark theme";
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className={`text-ink-2 transition-colors hover:text-ink ${className}`}>
      {theme === "night" ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
