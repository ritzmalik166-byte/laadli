"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { prefersStill } from "@/lib/hooks";

/**
 * Opening of the home page, after evening darshan in Vrindavan. Lamps are lit
 * while the artwork loads and their light brings out the golden jharokha; the
 * bells ring, the curtain parts on Radha Krishna, and we pass through the arch
 * into the hero. A click or key press skips it. It lives in the layout, so
 * moving between pages never replays it.
 */
type Stage = "lamps" | "darshan" | "open" | "gone";
const ART = ["jharokha", "swing", "bell-silver", "swing-light", "peacock", "peacock-light", "canopy", "canopy-light", "lettering"];
const LAMPS = 7;
const LONGEST_WAIT = 6000;
const petals = Array.from({ length: 22 }, (_, i) => ({ left: (i * 41 + 7) % 100, size: 9 + ((i * 5) % 8), delay: ((i * 7) % 11) * 0.07, time: 2 + ((i * 3) % 5) * 0.25, turn: 200 + ((i * 83) % 400) }));

const Diya = ({ lit, i }: { lit: boolean; i: number }) => (
  <svg className="diya" data-lit={lit || undefined} style={{ "--i": i } as CSSProperties} viewBox="0 0 80 92">
    <circle className="diya-halo" cx="40" cy="34" r="62" fill="url(#d-halo)" />
    <g className="diya-flame">
      <path fill="url(#d-flame)" d="M41 2c2 13 11 21 11 35 0 9-5 15-12 15s-12-6-12-15C28 24 39 16 41 2Z" />
      <path fill="#fffbe8" opacity=".9" d="M40 27c1 6 5 9 5 15 0 4-2 7-5 7s-5-3-5-7c0-6 4-9 5-15Z" />
    </g>
    <path d="M40 47v11" stroke="#d8c7a0" strokeWidth="2.4" strokeLinecap="round" />
    <path fill="url(#d-brass)" d="M5 56c9 3 21 4 35 4s26-1 35-4c-2 14-13 24-26 26v3h8v4H23v-4h8v-3C18 80 7 70 5 56Z" />
    <path fill="url(#d-shade)" d="M5 56c9 3 21 4 35 4s26-1 35-4c-2 14-13 24-26 26v3h8v4H23v-4h8v-3C18 80 7 70 5 56Z" />
    <ellipse cx="40" cy="57" rx="35" ry="4.8" fill="#4a2c0b" /><ellipse className="diya-oil" cx="40" cy="57.5" rx="26" ry="2.8" fill="#e79a35" />
    <path d="M5 56c9 3 21 4.5 35 4.5S66 59 75 56" fill="none" stroke="#ffe6ac" strokeWidth="1.4" />
  </svg>
);

export default function Darshan() {
  const home = usePathname() === "/";
  const [stage, setStage] = useState<Stage>(home ? "lamps" : "gone");
  const [lit, setLit] = useState(0);
  const [brief, setBrief] = useState(false);

  useEffect(() => {
    if (stage !== "lamps") return;
    let loaded = 0, count = 0, end = 0;
    const began = performance.now();
    // the full opening once a visit, a shorter one on refresh
    let again = false;
    try { again = !!sessionStorage.getItem("darshan"); } catch { /* storage blocked */ }
    const imgs = ART.map((name) => { const i = new Image(); i.onload = i.onerror = () => { loaded++; }; i.src = `/art/${name}.webp`; return i; });
    const id = window.setInterval(() => {
      const allowed = performance.now() - began > LONGEST_WAIT ? LAMPS : Math.floor((loaded / ART.length) * LAMPS);
      if (count < allowed) setLit(++count);
      if (count === LAMPS) { clearInterval(id); end = window.setTimeout(() => { setBrief(again); setStage("darshan"); }, again ? 150 : 450); }
    }, again ? 70 : 210);
    return () => { clearInterval(id); clearTimeout(end); imgs.forEach((i) => { i.onload = i.onerror = null; }); };
  }, [stage]);

  useEffect(() => {
    if (stage !== "darshan" && stage !== "open") return;
    try { sessionStorage.setItem("darshan", "1"); } catch { /* storage blocked */ }
    const id = window.setTimeout(() => setStage(stage === "darshan" ? "open" : "gone"), stage === "darshan" ? (brief ? 1300 : 2100) : prefersStill() ? 0 : 1300);
    return () => clearTimeout(id);
  }, [stage, brief]);

  const waiting = stage === "lamps" || stage === "darshan";
  useEffect(() => {
    if (!waiting) return;
    // hold the page still, and let anyone in a hurry walk straight in
    const hold = (e: Event) => e.preventDefault(), skip = () => setStage("open");
    window.addEventListener("wheel", hold, { passive: false }); window.addEventListener("touchmove", hold, { passive: false });
    window.addEventListener("click", skip); window.addEventListener("keydown", skip);
    return () => { window.removeEventListener("wheel", hold); window.removeEventListener("touchmove", hold); window.removeEventListener("click", skip); window.removeEventListener("keydown", skip); };
  }, [waiting]);

  if (stage === "gone") return null;
  return (
    <div className="darshan" data-stage={stage} data-open={stage === "open" || undefined} role="status" aria-label="Loading" style={{ "--lit": lit / LAMPS } as CSSProperties}>
      <div className="darshan-in" aria-hidden>
        <svg width="0" height="0" style={{ position: "absolute" }}><defs>
          <linearGradient id="d-brass" x1="0" x2="1"><stop stopColor="#7d4f14" /><stop offset=".28" stopColor="#f0cb7c" /><stop offset=".5" stopColor="#c08c36" /><stop offset=".82" stopColor="#dcb05a" /><stop offset="1" stopColor="#6b420d" /></linearGradient>
          <linearGradient id="d-shade" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#3a1d04" stopOpacity="0" /><stop offset="1" stopColor="#3a1d04" stopOpacity=".6" /></linearGradient>
          <linearGradient id="d-flame" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#e8621a" stopOpacity=".5" /><stop offset=".35" stopColor="#ff9c2e" /><stop offset=".7" stopColor="#ffd566" /><stop offset="1" stopColor="#f08a2a" /></linearGradient>
          <radialGradient id="d-halo"><stop stopColor="#ffbe5c" stopOpacity=".5" /><stop offset=".35" stopColor="#ff9a3a" stopOpacity=".17" /><stop offset="1" stopColor="#ff8a2a" stopOpacity="0" /></radialGradient>
        </defs></svg>
        <div className="d-frame">
          <div className="d-light" />
          <div className="d-shrine">
            <img className="d-murti" src="/art/swing.webp" width={1024} height={1536} alt="" />
            <div className="parda parda--l" /><div className="parda parda--r" />
          </div>
          <img className="d-jharokha" src="/art/jharokha.webp" width={860} height={1290} alt="" fetchPriority="high" />
          <div className="diyas">{Array.from({ length: LAMPS }, (_, i) => <Diya key={i} i={i} lit={i < lit} />)}</div>
        </div>
      </div>
      <div className="d-bell" aria-hidden><img src="/art/bell-silver.webp" width={420} height={582} alt="" /></div>
      <div className="d-bell d-bell--r" aria-hidden><img src="/art/bell-silver.webp" width={420} height={582} alt="" /></div>
      <p className="darshan-name" lang="hi" aria-hidden>राधे राधे</p>
      <div className="d-petals" aria-hidden>{petals.map((p, i) => <i key={i} style={{ left: `${p.left}%`, width: p.size, height: p.size * 1.25, animationDelay: `${p.delay}s`, animationDuration: `${p.time}s`, "--turn": `${p.turn}deg` } as CSSProperties} />)}</div>
    </div>
  );
}
