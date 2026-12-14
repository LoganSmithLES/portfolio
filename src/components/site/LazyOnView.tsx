/**
 * Renders its children only once the placeholder scrolls near the viewport.
 * Used for heavy sections (the world map data) so they don't slow the first
 * paint. The placeholder reserves height so the page doesn't jump, and keeps
 * the section id so "/#travel-map" links can still scroll to it.
 */
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";

export default function LazyOnView({ id, minHeight, children }: { id: string; minHeight: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // Jumping straight to this section via a link should load it immediately.
  const [show, setShow] = useState(() => window.location.hash === `#${id}`);

  useEffect(() => {
    const el = ref.current;
    if (!el || show) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [show]);

  const placeholder = <div id={id} ref={ref} style={{ minHeight }} aria-hidden="true" />;
  if (!show) return placeholder;
  return <Suspense fallback={<div id={id} style={{ minHeight }} />}>{children}</Suspense>;
}
