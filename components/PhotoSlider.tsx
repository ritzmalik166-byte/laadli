"use client";
import { useRef, useState } from "react";
import { useAutoplay, useSwipe } from "@/lib/hooks";
import Words from "./Words";
import { Arrow, Photo, Section } from "./ui";

const slides = [
  { name: "Arrive", text: "A quiet, tree-lined road brings you home.", image: "avenue" },
  { name: "Settle in", text: "Homes that open out to water and evening light.", image: "villa" },
  { name: "Gather", text: "Tall rooms with space for the whole family.", image: "gather" },
  { name: "Be still", text: "A pavilion beside the lotus pond.", image: "pavilion" },
  { name: "Unwind", text: "A last swim as the sky turns gold.", image: "unwind" },
];

export default function PhotoSlider() {
  const [at, setAt] = useState(0);
  const n = slides.length, ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => setAt((a) => (a + d + n) % n);
  useAutoplay(ref, 6000, () => go(1), at);
  const swipe = useSwipe(go);
  return (
    <Section id="walk" className="walk" label="Take a walk through">
      <div className="bells" aria-hidden />
      <h2 className="t-section"><Words>Take a walk through</Words></h2>
      <div ref={ref} className="walk-slider reveal">
        <div className="walk-track" {...swipe}>
          {slides.map((s, i) => {
            const d = ((i - at + n + 2) % n) - 2; // -2 … 2
            return (
              <figure key={s.name} className="walk-slide" data-d={d} style={{ "--d": d } as React.CSSProperties} aria-hidden={d !== 0} onClick={() => { if (Math.abs(d) === 1) go(d); }}>
                <Photo name={s.image} alt={s.text} w={s.image === "gather" || s.image === "unwind" ? 1961 : undefined} h={s.image === "gather" || s.image === "unwind" ? 802 : undefined} sizes="(min-width:1024px) 64vw, 86vw" />
                <figcaption><strong>{s.name}</strong><span>{s.text}</span></figcaption>
              </figure>
            );
          })}
        </div>
        <Arrow dir="prev" tone="blue" label="Previous photo" onClick={() => go(-1)} />
        <Arrow dir="next" tone="blue" label="Next photo" onClick={() => go(1)} />
        <div className="walk-tabs">{slides.map((s, i) => <button key={s.name} type="button" aria-current={i === at || undefined} onClick={() => setAt(i)}>{s.name}</button>)}</div>
      </div>
    </Section>
  );
}
