/** Sets the browser tab title for the current page. */
import { useEffect } from "react";
import { SITE } from "../site.config";

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE.author}` : `${SITE.author}: robotics, games and a walkable moon`;
  }, [title]);
}
