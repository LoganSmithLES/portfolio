import { useSyncExternalStore } from "react";

/** Live result of a CSS media query (false during the very first server-free render if matchMedia is missing). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/**
 * Screens big enough for the pinned, sideways-scrolling scenes. Smaller ones
 * (phones, short laptop windows) get the same content stacked normally.
 */
export const PIN_QUERY = "(min-width: 1024px) and (min-height: 680px)";
