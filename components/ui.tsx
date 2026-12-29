"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { emit } from "./Overlays";

export function Photo({ name, alt, className, sizes = "100vw", eager, w = 1536, h = 1024 }: { name: string; alt: string; className?: string; sizes?: string; eager?: boolean; w?: number; h?: number }) {
  return <img className={className} src={`/img/${name}.webp`} srcSet={`/img/${name}-800.webp 800w, /img/${name}.webp ${w}w`} sizes={sizes} width={w} height={h} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />;
}

export function Arrow({ dir, tone, label, onClick }: { dir: "prev" | "next"; tone: "ivory" | "blue"; label: string; onClick: () => void }) {
  return (
    <button type="button" className={`arrow arrow--${tone}`} aria-label={label} onClick={onClick}>
      <img src={`/icons/arrow-${dir}-${tone === "ivory" ? "maroon" : "light"}.svg`} width={24} height={24} alt="" />
    </button>
  );
}

/** Arrows and position bars shared by the sliders. */
export function SliderControls({ names, at, to, what, tone = "ivory", className = "" }: { names: string[]; at: number; to: (i: number) => void; what: string; tone?: "ivory" | "blue"; className?: string }) {
  const n = names.length;
  return (
    <div className={`slider-controls ${className}`}>
      <Arrow dir="prev" tone={tone} label={`Previous ${what}`} onClick={() => to((at - 1 + n) % n)} />
      <Arrow dir="next" tone={tone} label={`Next ${what}`} onClick={() => to((at + 1) % n)} />
      <div className="bars">{names.map((name, i) => <button key={name} type="button" data-on={i === at || undefined} aria-current={i === at || undefined} aria-label={`Go to ${name}`} onClick={() => to(i)}><i /></button>)}</div>
    </div>
  );
}

export function EnquireButton({ community, className, children }: { community?: string; className: string; children: ReactNode }) {
  return <button type="button" className={className} onClick={() => emit("enquire", community)}>{children}</button>;
}

/** Fades and lifts its content in when the section arrives, as in the Figma "Before → Revealed" states. */
export function Section({ id, className, children, label }: { id: string; className: string; children: ReactNode; label: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.in = ""; io.disconnect(); } }, { threshold: 0, rootMargin: "0px 0px -30% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <section ref={ref} id={id} className={`section ${className}`} aria-label={label}>{children}</section>;
}
