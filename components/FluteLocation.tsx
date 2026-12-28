"use client";
import { useRef, useState } from "react";
import { site } from "@/lib/site";
import { useSwipe } from "@/lib/hooks";
import Words from "./Words";
import { Section, SliderControls } from "./ui";

const places = [
  { label: "ISKCON Vrindavan", name: "ISKCON Vrindavan", text: "The Krishna Balaram Mandir, known for its daily kirtan." },
  { label: "Prem Mandir", name: "Prem Mandir", text: "The white marble temple that lights up every evening." },
  { label: "Banke Bihari Temple", name: "Banke Bihari Temple", text: "The much-loved temple in the lanes of old Vrindavan." },
  { label: "Janmabhoomi", name: "Shri Krishna Janmabhoomi", text: "The birthplace of Shri Krishna, in Mathura." },
  { label: "Mathura Junction", name: "Mathura Junction", text: "The main railway station for Mathura and Vrindavan." },
  { label: "Yamuna Expressway", name: "Yamuna Expressway", text: "The road that links Braj with Delhi NCR and Agra." },
];

export default function FluteLocation() {
  const [at, setAt] = useState(0);
  const timer = useRef(0);
  const swipe = useSwipe((d) => setAt((a) => Math.min(places.length - 1, Math.max(0, a + d))));
  return (
    <Section id="location" className="loc" label="Location">
      <div className="pearls" aria-hidden />
      <h2 className="t-section"><Words>Close to the temples, connected to the capital</Words></h2>
      <div className="stage loc-stage reveal" style={{ "--at": at } as React.CSSProperties}>
        <div className="flute" {...swipe}>
          <img src="/art/flute.webp" width={1920} height={640} alt="" loading="lazy" />
          {places.map((p, i) => (
            <button key={p.label} type="button" className="hole" style={{ "--i": i } as React.CSSProperties} aria-current={i === at || undefined}
              onClick={() => setAt(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") timer.current = window.setTimeout(() => setAt(i), 150); }} onPointerLeave={() => clearTimeout(timer.current)}>
              <span className="waves" aria-hidden><svg viewBox="0 0 82.5 46.5" fill="none"><path d="M25.25 45.25a22 22 0 0 1 32 0" /><path d="M13.25 31.25a40 40 0 0 1 56 0" /><path d="M1.25 17.25a58 58 0 0 1 80 0" /></svg></span>
              <i aria-hidden /><b>{p.label}</b>
            </button>
          ))}
        </div>
        <i className="loc-thread" aria-hidden />
        <div className="loc-card" aria-live="polite"><div key={at}><strong>{places[at].name}</strong><p className="t-body">{places[at].text}</p></div></div>
        <SliderControls className="loc-controls" tone="blue" names={places.map((p) => p.name)} at={at} to={setAt} what="place" />
      </div>
      <a href={site.map} target="_blank" rel="noopener" className="btn btn--dark">Open in Google Maps</a>
    </Section>
  );
}
