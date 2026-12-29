"use client";
import { useEffect, useRef, useState } from "react";
import { Arrow, Photo, Section } from "./ui";

// x / y: marker position as a fraction of the map artwork
const places = [
  { name: "Full view", text: "", x: 0.5, y: 0.5 },
  { name: "Main entrance", text: "Gated entry with security.", x: 0.496, y: 0.836 },
  { name: "Lotus pond", text: "The calm centre of the community.", x: 0.49, y: 0.415 },
  { name: "Goushala", text: "A clean, open home for the cows.", x: 0.184, y: 0.667 },
  { name: "Swimming pool", text: "Pool, deck and shaded loungers.", x: 0.89, y: 0.46 },
  { name: "Meditation center", text: "A quiet pavilion for prayer and yoga.", x: 0.84, y: 0.17 },
  { name: "Mini golf", text: "A small green for family evenings.", x: 0.176, y: 0.158 },
];
const ZOOM = 1.9444;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export default function MasterPlan() {
  const [at, setAt] = useState(0);
  const [box, setBox] = useState({ w: 1440, h: 800 });
  const view = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(view.current!);
    return () => ro.disconnect();
  }, []);
  const go = (d: number) => setAt((a) => (a + d + places.length) % places.length);

  const wide = box.w >= 1000;
  const mw = Math.max(box.w, box.h * 1.5), mh = mw / 1.5; // map covers the view at 3:2
  const p = places[at], z = at ? ZOOM : 1;
  const x = at ? clamp(box.w * (wide ? 0.639 : 0.5) - p.x * mw * z, box.w - mw * z, 0) : (box.w - mw) / 2;
  const y = at ? clamp(box.h * (wide ? 0.5125 : 0.42) - p.y * mh * z, box.h - mh * z, 0) : (box.h - mh) / 2;
  const px = x + p.x * mw * z, py = y + p.y * mh * z;

  return (
    <Section id="explore" className="plan" label="Explore the master plan">
      <div ref={view} className="plan-view">
        <div className="plan-map" style={{ width: mw, height: mh, transform: `translate3d(${x}px,${y}px,0) scale(${z})`, "--z": z } as React.CSSProperties}>
          <Photo name="map" alt="Illustrated master plan of Laadli Govindvan with homes, lotus pond, pool, goushala and gardens" sizes="180vw" />
          {places.slice(1).map((m, i) => (
            <button key={m.name} type="button" className="marker" data-on={i + 1 === at || undefined} style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }} aria-label={m.name} onClick={() => setAt(i + 1)}><i /></button>
          ))}
        </div>
        {at > 0 && (
          <div key={at} className="plan-place" style={{ left: clamp(px, wide ? box.w * 0.314 + 160 : 168, box.w - 176), top: Math.min(py + 34, box.h - 116) }}>
            <strong>{p.name}</strong><span>{p.text}</span>
          </div>
        )}
      </div>
      <div className="plan-panel reveal">
        <h2 className="t-card">Explore the Govindvan Master Plan</h2>
        <div className="plan-list">{places.map((m, i) => <button key={m.name} type="button" aria-current={i === at || undefined} onClick={() => setAt(i)}>{m.name}</button>)}</div>
        <div className="plan-arrows"><Arrow dir="prev" tone="blue" label="Previous place" onClick={() => go(-1)} /><Arrow dir="next" tone="blue" label="Next place" onClick={() => go(1)} /></div>
        <p className="t-mini dusk">Illustration of Laadli Govindvan. Final layout as per approved plans.</p>
      </div>
    </Section>
  );
}
