"use client";

import { useEffect, useRef } from "react";

const SIZE = 16; // px, the tile
const STEP = 4; // px, the grid it snaps to, so it moves in pixels like everything else

// Replaces the mouse pointer with a black tile. It inverts whatever is under
// it, grows over anything clickable, and steps aside inside a post, where the
// normal text cursor is more use.
export default function Cursor() {
  const ref = useRef(null);

  useEffect(() => {
    const tile = ref.current;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");

    let x = 0;
    let y = 0;
    let raf = 0;
    const place = () => {
      raf = 0;
      const sx = Math.round((x - SIZE / 2) / STEP) * STEP;
      const sy = Math.round((y - SIZE / 2) / STEP) * STEP;
      tile.style.transform = `translate(${sx}px, ${sy}px)`;
    };
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      const el = e.target instanceof Element ? e.target : null;
      tile.dataset.state = !el || el.closest(".prose")
        ? "off"
        : el.closest("[data-resolve], .name, .tinted")
          ? "over"
          : el.closest("a, button")
            ? "link"
            : "on";
      if (!raf) raf = requestAnimationFrame(place);
    };
    const onLeave = () => {
      tile.dataset.state = "off";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return <div ref={ref} className="cursor" data-state="off" aria-hidden="true" />;
}
