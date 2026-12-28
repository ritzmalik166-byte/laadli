"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { prefersStill } from "@/lib/hooks";

let lenis: Lenis | null = null;

/** Glides to a page position, or jumps there when less motion is asked for. */
export function scrollToY(y: number, duration = 1.3) {
  if (lenis) lenis.scrollTo(y, { duration, easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2) });
  else window.scrollTo(0, y);
}

/*
  Scroll-linked movement. For every section this works out
    --e  0 to 1 as the section arrives,
    --v  -1 to 1 as it crosses the screen,
    --gone  0 to 1 as it leaves over the top,
  and hands the value only to the parts that move; globals.css ("on scroll")
  says how. Unset, everything rests in its final place, so the page is whole
  without this script and for anyone who prefers less motion.
*/
type Kind = "e" | "v" | "gone";
const CAST: [section: string, kind: Kind, parts: string][] = [
  [".hero", "gone", ".hero-canopy,.hero-swing,.hero-title,.hero-text,.hero-actions,.hero-glow"],
  [".props", "e", ".window"],
  [".props", "v", ".window-open img"],
  [".walk", "e", ".bells,.walk-slide"],
  [".plan", "e", ".plan-map>img,.marker"],
  [".story", "e", ".story-in"],
  [".loc", "e", ".pearls,.flute>img,.hole"],
  [".visit", "e", ".visit-peacock"],
];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** A cusped temple arch in the middle of a w × h box, growing until the box is inside it. */
function arch(w: number, h: number, t: number) {
  const from = Math.min(h * 0.62, w * 0.8), S = from * (Math.max(w * 1.1, h * 5.4) / from) ** t;
  const x = (v: number) => (w / 2 + v * S).toFixed(1), y = (v: number) => (h / 2 + v * S).toFixed(1), r = (v: number) => (v * S).toFixed(1);
  const cusp = (px: number, py: number, rad: number) => `A${r(rad)} ${r(rad)} 0 0 1 ${x(px)} ${y(py)}`;
  return `path("M${x(-0.42)} ${y(0.62)}V${y(-0.08)}${cusp(-0.36, -0.26, 0.11)}${cusp(-0.23, -0.4, 0.11)}${cusp(-0.09, -0.49, 0.1)}Q${x(-0.03)} ${y(-0.54)} ${x(0)} ${y(-0.64)}Q${x(0.03)} ${y(-0.54)} ${x(0.09)} ${y(-0.49)}${cusp(0.23, -0.4, 0.1)}${cusp(0.36, -0.26, 0.11)}${cusp(0.42, -0.08, 0.11)}V${y(0.62)}Z")`;
}

export default function ScrollMotion() {
  const path = usePathname();
  useEffect(() => {
    if (prefersStill()) return;
    lenis = new Lenis({ lerp: 0.085, prevent: (n) => n.tagName === "DIALOG" });
    const plan = document.querySelector<HTMLElement>(".plan-view");
    const swings = [...document.querySelectorAll<HTMLElement>(".amen-row li")], amen = document.querySelector<HTMLElement>(".amen");
    const cast = CAST.flatMap(([s, kind, parts]) => {
      const sec = document.querySelector<HTMLElement>(s);
      return sec ? [{ sec, kind, to: [...sec.querySelectorAll<HTMLElement>(parts)], top: 0, h: 0, last: "" }] : [];
    });
    let vh = innerHeight, dirty = true, was = -1, sway = 0, push = 0, then = 0, raf = 0;
    const measure = () => {
      vh = innerHeight; dirty = true;
      for (const c of cast) { c.top = c.sec.offsetTop; c.h = c.sec.offsetHeight; }
    };
    const paint = (y: number) => {
      for (const c of cast) {
        const at = c.top - y;
        const v = c.kind === "e" ? 1 - (1 - clamp((vh * 0.92 - at) / (vh * 0.84))) ** 1.4
          : c.kind === "gone" ? clamp(-at / c.h)
          : clamp((at + c.h / 2 - vh / 2) / (vh / 2 + c.h / 2), -1, 1);
        const s = v.toFixed(4);
        if (s !== c.last && plan && c.kind === "e" && c.sec.contains(plan)) plan.style.clipPath = v < 1 ? arch(plan.offsetWidth, plan.offsetHeight, v ** 2.4) : "none";
        if (s !== c.last) { c.last = s; for (const el of c.to) el.style.setProperty(`--${c.kind}`, s); }
      }
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      lenis?.raf(now);
      const y = window.scrollY, dt = Math.min(40, now - then || 16);
      then = now;
      const speed = was < 0 ? 0 : (y - was) / dt;
      if (dirty || y !== was) { dirty = false; was = y; paint(y); }
      // The amenity swings hang free: the page's movement sets them swinging, then they settle.
      if (!swings.length || !amen) return;
      const near = amen.offsetTop < y + vh && amen.offsetTop + amen.offsetHeight > y;
      push += (clamp(speed, -2.4, 2.4) * -0.02 - sway * 0.000016 * dt * 16 - push * 0.045) * (dt / 16);
      sway = clamp(sway + push * (dt / 16), -7, 7);
      if (Math.abs(sway) < 0.004 && Math.abs(push) < 0.002) sway = push = 0;
      if (near) for (const el of swings) { const s = sway.toFixed(3); if (el.style.getPropertyValue("--sway") !== s) el.style.setProperty("--sway", s); }
    };

    // Links to a part of this page glide there. Next leaves the link alone once it is handled.
    const onClick = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[href*='#']");
      if (!a || a.target || a.origin !== location.origin || a.pathname !== location.pathname) return;
      const el = document.getElementById(a.hash.slice(1));
      if (!el) return;
      e.preventDefault();
      history.pushState(null, "", a.hash === "#top" ? location.pathname : a.hash);
      scrollToY(a.hash === "#top" ? 0 : el.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0));
    };
    document.addEventListener("click", onClick, true);
    const ro = new ResizeObserver(measure);
    ro.observe(document.body); addEventListener("resize", measure);
    measure(); raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("resize", measure);
      document.removeEventListener("click", onClick, true);
      lenis?.destroy(); lenis = null;
    };
  }, [path]);
  return null;
}
