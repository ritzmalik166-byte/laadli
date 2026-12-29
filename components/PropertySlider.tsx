"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { properties } from "@/lib/properties";
import { useAutoplay, useSwipe } from "@/lib/hooks";
import Words from "./Words";
import { EnquireButton, Photo, Section, SliderControls } from "./ui";

export default function PropertySlider() {
  const [at, setAt] = useState(0);
  const n = properties.length, ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => setAt((a) => (a + d + n) % n);
  useAutoplay(ref, 8000, () => go(1), at);
  const swipe = useSwipe(go);
  return (
    <Section id="properties" className="props texture" label="Properties">
      <div ref={ref} className="stage props-stage" {...swipe}>
        <h2 className="t-small-h silver props-head"><Words>Two Sacred Destinations. A Place to Make Your Own.</Words></h2>
        <div className="props-texts reveal">
          {properties.map((p, i) => (
            <article key={p.slug} className="props-text" data-on={i === at || undefined} data-side={i < at ? "left" : "right"} inert={i !== at}>
              <p className="t-small gold">{i + 1} of {n}</p>
              <h3 className="t-section">{p.name}</h3>
              <p className="t-small-h gold">{p.tagline}</p>
              <p className="t-body silver">{p.blurb}</p>
              <div className="actions">
                {p.film && <link rel="prefetch" as="image" href={p.film.replace(".mp4", ".webp")} />}
                <Link href={`/properties/${p.slug}/`} className="btn btn--plate">View property</Link>
                <EnquireButton community={p.name} className="btn btn--light">{p.cta}</EnquireButton>
              </div>
            </article>
          ))}
        </div>
        <div className="props-windows">
          {properties.map((p, i) => {
            const pos = (i - at + n) % n;
            const inner = (
              <>
                <span className="window-open"><Photo name={`prop-${p.slug.replace("laadli-", "")}`} w={590} h={721} alt={pos ? "" : p.name} sizes="(min-width:1024px) 700px, 140vw" /></span>
                <img className="window-frame" src="/art/jharokha-silver.webp" width={900} height={1200} alt="" loading="lazy" draggable={false} />
              </>
            );
            // one element whatever its place, so every change slides; a side window comes forward first
            return (
              <Link key={p.slug} href={`/properties/${p.slug}/`} className={`window pos-${pos}`} style={{ "--o": i - at } as React.CSSProperties} aria-label={`${pos ? "Show" : "View"} ${p.name}`}
                onClick={(e) => { if (pos) { e.preventDefault(); setAt(i); } }}>{inner}</Link>
            );
          })}
        </div>
        <SliderControls className="props-controls reveal" names={properties.map((p) => p.name)} at={at} to={setAt} what="property" />
      </div>
    </Section>
  );
}
