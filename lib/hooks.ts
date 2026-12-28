"use client";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export const prefersStill = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Calls `next` every `ms` while the element is on screen and nobody is interacting with it. Restarts when `key` changes. */
export function useAutoplay(ref: RefObject<HTMLElement | null>, ms: number, next: () => void, key: unknown) {
  const fn = useRef(next);
  useEffect(() => { fn.current = next; });
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersStill()) return;
    let seen = false, held = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.35 });
    io.observe(el);
    const hold = () => { held = true; }, free = () => { held = false; };
    const over = (e: PointerEvent) => { if (e.pointerType === "mouse") held = true; };
    const focus = (e: FocusEvent) => { if ((e.target as HTMLElement).matches(":focus-visible")) hold(); };
    el.addEventListener("pointerenter", over); el.addEventListener("pointerleave", free);
    el.addEventListener("focusin", focus); el.addEventListener("focusout", free);
    const id = window.setInterval(() => { if (seen && !held && !document.hidden) fn.current(); }, ms);
    return () => {
      clearInterval(id); io.disconnect();
      el.removeEventListener("pointerenter", over); el.removeEventListener("pointerleave", free);
      el.removeEventListener("focusin", focus); el.removeEventListener("focusout", free);
    };
  }, [ref, ms, key]);
}

/** Horizontal drag / swipe. Returns handlers to spread on the element. */
export function useSwipe(go: (dir: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  return {
    onPointerDown: (e: React.PointerEvent) => { start.current = { x: e.clientX, y: e.clientY }; dragged.current = false; },
    onPointerUp: (e: React.PointerEvent) => {
      if (!start.current) return;
      const dx = e.clientX - start.current.x, dy = e.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { dragged.current = true; go(dx < 0 ? 1 : -1); }
    },
    onPointerCancel: () => { start.current = null; },
    onClickCapture: (e: React.MouseEvent) => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); dragged.current = false; } },
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
  };
}

/** A row that scrolls sideways and snaps: which item is centred, and a way to slide to another. */
export function useRow<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    const el = ref.current!;
    let raf = 0;
    const read = () => {
      raf = 0;
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0, gap = Infinity;
      [...el.children].forEach((c, i) => { const k = c as HTMLElement, d = Math.abs(k.offsetLeft + k.offsetWidth / 2 - mid); if (d < gap) { gap = d; best = i; } });
      setAt(best);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(read); };
    el.addEventListener("scroll", ask, { passive: true });
    return () => { cancelAnimationFrame(raf); el.removeEventListener("scroll", ask); };
  }, []);
  const to = useCallback((i: number) => {
    const el = ref.current, n = el?.children.length ?? 0;
    if (!el || !n) return;
    const k = el.children[(i + n) % n] as HTMLElement;
    el.scrollTo({ left: k.offsetLeft + k.offsetWidth / 2 - el.clientWidth / 2, behavior: prefersStill() ? "auto" : "smooth" });
  }, []);
  return { ref, at, to };
}
