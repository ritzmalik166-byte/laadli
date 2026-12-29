"use client";
import { useEffect, useState } from "react";
import { useAutoplay, useRow } from "@/lib/hooks";
import Words from "./Words";
import { Photo, Section, SliderControls } from "./ui";

const items = [
  { name: "Meditation center", text: "A quiet pavilion beside still water.", image: "am-meditation", rope: 230 },
  { name: "Goushala", text: "A clean, open home for the cows.", image: "am-goushala", rope: 310 },
  { name: "Swimming pool", text: "A shaded deck and clear water.", image: "am-pool", rope: 250 },
  { name: "Mini golf", text: "A small green for easy evenings.", image: "am-golf", rope: 330 },
  { name: "Open gym", text: "Equipment and a path under the trees.", image: "am-gym", rope: 210 },
];

export default function Amenities() {
  const [hover, setOn] = useState<number | null>(null);
  // Below desktop the swings are a slider, and the one in the middle swings.
  const [slider, setSlider] = useState(false);
  const { ref, at, to } = useRow<HTMLUListElement>();
  useEffect(() => {
    const q = window.matchMedia("(max-width:1023px)"), set = () => setSlider(q.matches);
    set(); q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);
  useAutoplay(ref, 5500, () => { if (slider) to(at + 1); }, at);
  const on = slider ? at : hover;
  return (
    <Section id="amenities" className="amen texture" label="Amenities">
      <div className="stage amen-stage">
        <div className="amen-text"><h2 className="t-section"><Words>What Life Beyond Your Plot Could Look Like</Words></h2><p className="t-body silver reveal"><span className="hint-hover">Move over a swing to set it moving.</span><span className="hint-touch">Swipe through the swings.</span></p></div>
        <ul ref={ref} className="amen-row">
          {items.map((a, i) => (
            <li key={a.name} style={{ "--rope": a.rope, "--i": i } as React.CSSProperties}>
              <button type="button" className="swing" data-on={on === i || undefined}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setOn(i); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") setOn(null); }}
                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setOn(i); }} onBlur={() => setOn(null)}
                onClick={() => { if (slider) to(i); else setOn(i); }}>
                <span className="swing-rope" /><img className="swing-knot" src="/art/knot.svg" width={60} height={92} alt="" draggable={false} />
                <span className="swing-card"><Photo name={a.image} alt="" sizes="260px" w={442} h={817} /><span className="swing-plate"><strong>{a.name}</strong><span>{a.text}</span></span></span>
              </button>
            </li>
          ))}
        </ul>
        <SliderControls className="amen-controls" names={items.map((a) => a.name)} at={at} to={to} what="amenity" />
      </div>
    </Section>
  );
}
