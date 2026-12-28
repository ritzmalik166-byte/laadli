"use client";
import { useEffect, useRef } from "react";
import LivingArt from "./LivingArt";
import { emit } from "./Overlays";
import { prefersStill } from "@/lib/hooks";

const facts = [
  { key: "location", label: "Location", lines: ["Chandrodaya", "Temple Road"] },
  { key: "tree", label: "Developed", lines: ["50+ acres of", "thoughtful land"] },
  { key: "family", label: "Community", lines: ["1200+", "happy families"] },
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
        <div className="hero-canopy"><LivingArt preset="canopy" width={1536} height={864} alt="" eager /></div>
        <div className="hero-swing"><div className="prakat-glow" aria-hidden /><div className="prakat"><div className="sway">
          <img className="art-shadow" src="/art/swing-shadow.webp" width={420} height={630} alt="" />
          <LivingArt preset="swing" width={1024} height={1536} alt="Radha and Krishna seated together on a golden swing hung with flower garlands" eager />
        </div></div>
        </div>
        <div className="hero-peacock">
          <img className="art-shadow" src="/art/peacock-shadow.webp" width={420} height={236} alt="" />
          <LivingArt preset="peacock" width={1536} height={864} alt="A peacock resting below the swing" eager />
        </div>
      </div>
      <div className="petals" aria-hidden>{petals.map((p, i) => <i key={i} style={{ left: `${p.left}%`, width: p.size, height: p.size, animationDelay: `${p.delay}s`, animationDuration: `${p.time}s` }} />)}</div>
      <h1 className="hero-title">
        <span>Live in the rhythm of</span>
        <span className="hero-braj"><img src="/art/lettering.webp" width={1100} height={733} alt="Braj" /><i aria-hidden /></span>
      </h1>
      <p className="hero-text t-lead">Contemporary homes in the land of Shri Krishna, shaped by the calm of the Yamuna, the colours of the peacock and the timeless spirit of Vrindavan.</p>
      <div className="hero-actions">
        <a href="#properties" className="btn btn--plate">Explore the residences</a>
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
