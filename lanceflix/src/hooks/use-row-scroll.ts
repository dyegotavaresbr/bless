import { useCallback, useEffect, useRef, useState, type UIEvent } from "react";

export function useRowScroll() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [edges, setEdges] = useState({ canScroll: false, atStart: true, atEnd: false });

  const measure = useCallback((track: HTMLDivElement) => {
    const max = track.scrollWidth - track.clientWidth;
    setEdges({ canScroll: max > 2, atStart: track.scrollLeft <= 2, atEnd: track.scrollLeft >= max - 2 });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    measure(track);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure(track));
    observer.observe(track);
    return () => observer.disconnect();
  }, [measure]);

  const onScroll = useCallback((event: UIEvent<HTMLDivElement>) => {
    const track = event.currentTarget;
    if (Math.abs(track.scrollLeft) > 0) setHasScrolled(true);
    measure(track);
  }, [measure]);

  const scroll = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const max = track.scrollWidth - track.clientWidth;
    const left = Math.max(0, Math.min(max, track.scrollLeft + direction * track.clientWidth * 0.8));
    track.style.scrollSnapType = "none";
    track.scrollTo({ left, behavior: reducedMotion ? "auto" : "smooth" });
    window.setTimeout(() => { track.style.scrollSnapType = ""; measure(track); }, reducedMotion ? 0 : 650);
  };

  return { trackRef, onScroll, scroll, hasScrolled, ...edges };
}