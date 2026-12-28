import { useLayoutEffect, useRef } from "react";

// Glides children marked with data-flip to their new position whenever the
// list order changes (FLIP). Newly added children fade in instead.
export default function useFlip() {
  const container = useRef(null);
  const positions = useRef(null);

  useLayoutEffect(() => {
    const el = container.current;
    if (!el) return;
    const visible = el.offsetParent !== null;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const previous = positions.current;
    const next = new Map();

    el.querySelectorAll("[data-flip]").forEach((child) => {
      const key = child.dataset.flip;
      const top = child.offsetTop;
      next.set(key, top);
      if (!visible || !previous || reduced) return;

      if (!previous.has(key)) {
        child.animate(
          [
            { opacity: 0, transform: "translateY(-10px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" }
        );
      } else if (previous.get(key) !== top) {
        child.animate(
          [{ transform: `translateY(${previous.get(key) - top}px)` }, { transform: "none" }],
          { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }
        );
      }
    });
    // Offsets read while hidden are all zero, so don't remember them.
    positions.current = visible ? next : null;
  });

  return container;
}

// Stable keys for a list of names that may contain duplicates.
export function flipKeys(names) {
  const seen = {};
  return names.map((name) => {
    seen[name] = (seen[name] ?? 0) + 1;
    return `${name}#${seen[name]}`;
  });
}
