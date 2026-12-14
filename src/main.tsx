/**
 * App entry point.
 *
 * Fonts are bundled from npm (fontsource) rather than loaded from Google
 * Fonts, so visitors' browsers never contact a third party just to draw text.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Archivo (headings, with a width axis for the expanded "technical drawing" look),
// IBM Plex Sans/Mono (body and annotations), Newsreader (long-form reading).
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
// Weight-axis-only Newsreader: less than half the download of the optical-size version.
import "@fontsource-variable/newsreader/wght.css";
import "@fontsource-variable/newsreader/wght-italic.css";
import "./index.css";
import App from "./App.tsx";
import { isFramedByAnotherSite } from "./lib/safety";

const root = document.getElementById("root")!;

// For the curious who open the console. (Yes, there are secrets. No, this doesn't count as one.)
console.info(
  "%cHello, fellow tinkerer.%c\nNo trackers in here: check the Network tab. The source is at github.com/LoganSmithLES.\nThere are seven secrets on the site and nine more on the moon. An old cheat code is a good place to start.",
  "font: 600 16px system-ui; color: #f04e57",
  "font: 13px system-ui"
);

if (isFramedByAnotherSite()) {
  root.textContent = "This site can't be displayed inside another page.";
} else {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
