"use client";
import { useEffect, useRef, useState } from "react";
import { useAutoplay, useSwipe } from "@/lib/hooks";
import { scrollToY } from "./ScrollMotion";
import { Photo, Section } from "./ui";

const times = [
  { name: "Dawn", image: "dawn", title: "Mornings in Vrindavan Have Their Own Rhythm", text: "Temple bells, mist on the river and a slow first cup of tea. Morning in Vrindavan has its own rhythm. That spirit inspires the approach to planning at Govindvan.", alt: "Temples and ghats on the Yamuna at dawn" },
  { name: "Afternoon", image: "afternoon", title: "The Spaces Between Homes Matter, Too", text: "Kadamba trees cool the walkways while children play and elders rest. Every home has a green corner close by.", alt: "Garden homes with kadamba trees and peacocks in the afternoon" },
  { name: "Night", image: "night", title: "Lamps on the water", text: "The evening aarti ends, the lamps drift past and the family comes home. A home is not just a place to live. It is a place to belong.", alt: "Lamps drifting on the Yamuna at night" },
];

const PINNED = "(prefers-reduced-motion:no-preference)";

export default function Story() {
  const [at, setAt] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  // On wide screens the section holds still while scrolling carries the day from
  // dawn to night. Matches the pinned layout in globals.css.
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const q = window.matchMedia(PINNED), scene = ref.current!, sec = scene.parentElement!;
    let raf = 0;
    const read = () => { raf = 0; const run = sec.offsetHeight - scene.offsetHeight; if (run > 0) setAt(Math.min(2, Math.max(0, Math.floor(((window.scrollY - sec.offsetTop) / run) * 3)))); };
    const ask = () => { if (!raf) raf = requestAnimationFrame(read); };
    const set = () => { setPinned(q.matches); removeEventListener("scroll", ask); if (q.matches) { addEventListener("scroll", ask, { passive: true }); ask(); } };
    set(); q.addEventListener("change", set);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); q.removeEventListener("change", set); };
  }, []);
  const show = (i: number) => {
    if (!pinned) return setAt(i);
    const scene = ref.current!, sec = scene.parentElement!;
    scrollToY(sec.offsetTop + ((sec.offsetHeight - scene.offsetHeight) * (i + 0.5)) / 3);
  };
  const go = (d: number) => show((at + d + 3) % 3);
  useAutoplay(ref, 9000, () => { if (!pinned) go(1); }, at);
  const swipe = useSwipe(go);
  return (
    <Section id="story" className="story" label="Our story">
      <div ref={ref} className="story-in" data-at={at} {...swipe}>
        {times.map((t, i) => <div key={t.name} className="story-scene" data-on={i === at || undefined} aria-hidden={i !== at}><Photo name={t.image} alt={t.alt} /></div>)}
        <div className="story-lamps" aria-hidden><i /><i /><i /><i /></div>
        <div className="stage story-stage">
          <div className="story-plate reveal">
            <div className="story-copies">
              {times.map((t, i) => <article key={t.name} data-on={i === at || undefined} data-side={i < at ? "left" : "right"} inert={i !== at}><h2 className="t-card maroon">{t.title}</h2><p className="t-body">{t.text}</p></article>)}
            </div>
            <p className="t-small bronze">5 Projects Delivered</p>
          </div>
          <div className="story-time reveal">
            <i className="story-line" /><i className="story-knob" />
            {times.map((t, i) => <button key={t.name} type="button" aria-current={i === at || undefined} onClick={() => show(i)}><i />{t.name}</button>)}
          </div>
        </div>
      </div>
    </Section>
  );
}
