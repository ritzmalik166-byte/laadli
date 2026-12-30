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
    --f  0 to 1 as the footer rises until the page ends,
  and hands the value only to the parts that move; globals.css ("on scroll")
  says how. Unset, everything rests in its final place, so the page is whole
  without this script and for anyone who prefers less motion.
*/
type Kind = "e" | "v" | "gone" | "f";
// A fourth value makes a part glide after the scroll instead of following it exactly: the larger, the quicker it catches up.
const CAST: [section: string, kind: Kind, parts: string, soft?: number][] = [
  [".hero", "gone", ".hero-canopy,.hero-swing,.hero-title,.hero-text,.hero-actions,.hero-glow"],
  [".props", "e", ".window"],
  [".props", "v", ".window-open img"],
  [".walk", "e", ".bells,.walk-slide"],
  [".plan", "e", ".plan-map>img,.marker"],
  [".story", "e", ".story-in"],
  [".loc", "e", ".pearls,.flute>img,.hole"],
  [".visit", "e", ".visit-fill", 0.55],
  [".visit", "e", ".planner", 0.6],
  [".visit", "v", ".visit-text", 2],
  [".prop-close", "e", ".prop-close>*", 1.6],
  [".footer", "f", "", 1.5],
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
    const cast = CAST.flatMap(([s, kind, parts, soft]) => {
      const sec = document.querySelector<HTMLElement>(s);
      return sec ? [{ sec, kind, to: parts ? [...sec.querySelectorAll<HTMLElement>(parts)] : [sec], top: 0, h: 0, last: "", soft, aim: -9, now: -9 }] : [];
    });
    // The peacock flies with the scroll: --p runs 0 to 1 from when its section starts to arrive until its place is nearly all on
    // screen, and eases towards that so the bird glides on a moment after the scroll stops (globals.css, "visit").
    const bird = document.querySelector<HTMLElement>(".visit-peacock"), birdSec = bird?.closest<HTMLElement>(".visit");
    let birdAim = -1, birdNow = -1, birdLast = "";
    let vh = innerHeight, dirty = true, was = -1, sway = 0, push = 0, then = 0, raf = 0;
    const measure = () => {
      vh = innerHeight; dirty = true;
      for (const c of cast) { c.top = c.sec.offsetTop; c.h = c.sec.offsetHeight; }
      // the footer is timed from its words, not its edge: the art above runs down into it, so its edge arrives long before anything to read
      for (const c of cast) if (c.kind === "f") { const lead = (c.sec.firstElementChild as HTMLElement | null)?.offsetTop ?? 0; c.top += lead; c.h -= lead; }
    };
    const paint = (y: number) => {
      for (const c of cast) {
        const at = c.top - y;
        const v = c.kind === "e" ? 1 - (1 - clamp((vh * 0.92 - at) / (vh * 0.84))) ** 1.4
          : c.kind === "gone" ? clamp(-at / c.h)
          // the footer is last on the page, so it finishes exactly as the page runs out
          : c.kind === "f" ? 1 - (1 - clamp((vh - at) / (Math.min(c.h, vh) * 0.96))) ** 1.3
          : clamp((at + c.h / 2 - vh / 2) / (vh / 2 + c.h / 2), -1, 1);
        if (c.soft) { c.aim = v; if (c.now < -1) c.now = v; continue; }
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
      // the soft parts ease towards where the scroll says they should be, so even a quick flick fills in slowly
      for (const c of cast) {
        if (!c.soft || c.now < -1) continue;
        c.now += (c.aim - c.now) * (1 - Math.exp(-c.soft * dt / 1000));
        if (Math.abs(c.aim - c.now) < 0.0004) c.now = c.aim;
        const s = c.now.toFixed(4);
        if (s !== c.last) { c.last = s; for (const el of c.to) el.style.setProperty(`--${c.kind}`, s); }
      }
      if (bird) {
        // from when the night starts rising into the section until the peacock's place is nearly all on screen
        // (on narrow screens the card stands between, so from when the peacock's place is a screen away)
        const r = bird.getBoundingClientRect(), sec = birdSec?.getBoundingClientRect().top ?? r.top;
        const done = innerWidth >= 1024 ? vh * 1.1 - sec : vh * 1.3 - r.top, left = r.top - (vh - Math.min(r.height, vh) * 0.95);
        birdAim = done <= 0 ? 0 : left <= 0 ? 1 : done / (done + left);
        if (birdNow < 0) birdNow = birdAim;
        birdNow += (birdAim - birdNow) * (1 - Math.exp(-1.15 * dt / 1000));
        // never slower than this, so it comes down and lands instead of hanging just above the ground
        const least = 0.09 * dt / 1000, gap = birdAim - birdNow;
        birdNow = Math.abs(gap) <= least ? birdAim : birdNow + Math.sign(gap) * Math.max(0, least - Math.abs(gap) * 0.00115 * dt);
        const s = birdNow.toFixed(4);
        if (s !== birdLast) {
          birdLast = s; bird.style.setProperty("--p", s);
          // the wingbeat calms as it comes in to land, and is still once it has
          const k = clamp((birdNow - 0.6) / 0.37), amp = birdNow >= 0.999 ? 0 : 1 - k * k * (3 - 2 * k);
          bird.style.setProperty("--amp", amp.toFixed(3));
        }
      }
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
