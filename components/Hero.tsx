"use client";
import { useEffect, useRef } from "react";
import { emit } from "./Overlays";
import { prefersStill } from "@/lib/hooks";

const facts = [
  { key: "location", label: "Projects", lines: ["5 Projects", "Delivered"] },
  { key: "developed", label: "Developed", lines: ["50+ acres of", "thoughtful land"] },
  { key: "community", label: "Community", lines: ["1200+", "happy families"] },
  { key: "progress", label: "In progress", lines: ["10+ acres under", "construction"] },
];
const petals = Array.from({ length: 11 }, (_, i) => ({ left: 34 + ((i * 37) % 64), delay: -(i * 2.7), time: 13 + ((i * 5) % 9), size: 7 + ((i * 3) % 6) }));

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  // layers drift at different depths with the pointer
  useEffect(() => {
    const el = ref.current!;
    if (prefersStill() || !window.matchMedia("(hover:hover)").matches) return;
    let raf = 0, x = 0, y = 0, tx = 0, ty = 0;
    const tick = () => {
      x += (tx - x) * 0.06; y += (ty - y) * 0.06;
      el.style.setProperty("--px", x.toFixed(4)); el.style.setProperty("--py", y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; if (!raf) raf = requestAnimationFrame(tick); };
    el.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); };
  }, []);

  return (
    <section ref={ref} className="hero" aria-label="Welcome">
      <div className="hero-scene">
        <div className="hero-glow" aria-hidden />
        <div className="hero-swing hero-tree"><div className="prakat">
          <div className="living" style={{ aspectRatio: "1479/1666" }}>
            <img src="/art/tree-still.webp" width={1479} height={1666} alt="" aria-hidden loading="eager" fetchPriority="high" />
            <img className="jhula" src="/art/tree-jhula.webp" width={1479} height={1666} alt="Radha and Krishna seated together on a golden swing beneath a tree, a peacock at their feet" loading="eager" fetchPriority="high" />
          </div>
        </div></div>
      </div>
      <div className="petals" aria-hidden>{petals.map((p, i) => <i key={i} style={{ left: `${p.left}%`, width: p.size, height: p.size, animationDelay: `${p.delay}s`, animationDuration: `${p.time}s` }} />)}</div>
      <h1 className="hero-title">
        <span>Live in the rhythm of</span>
        <span className="hero-braj"><img src="/art/lettering.webp" width={1100} height={733} alt="Braj" /><i aria-hidden /></span>
      </h1>
      <p className="hero-text t-lead">Explore thoughtfully planned residential plotted developments in Vrindavan and Khatu Shyam Ji, where spiritual heritage meets the freedom to shape a future of your own.</p>
      <div className="hero-actions">
        <a href="#properties" className="btn btn--plate">Explore Our Projects</a>
        <button type="button" className="btn btn--light" onClick={() => emit("film")}>Watch the film</button>
      </div>
      <ul className="hero-facts">
        {facts.map((f) => (
          <li key={f.key}><span className={`pendant pendant--${f.key}`} aria-hidden /><div><strong>{f.label}</strong><p>{f.lines[0]}<br />{f.lines[1]}</p></div></li>
        ))}
      </ul>
    </section>
  );
}
