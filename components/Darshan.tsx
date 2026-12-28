"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { prefersStill } from "@/lib/hooks";

/**
 * Opening of the home page, after the Figma preloader (217:3288 onwards): two
 * closed doors, the pearl border and the Braj lettering arrive, then the logo,
 * and the doors slide apart while the lettering settles into its place in the
 * banner. A click or key press skips it. It lives in the layout, so moving
 * between pages never replays it. The browser animates it on its own, and the
 * heavy work (LivingArt) waits for "darshan:gone", so nothing interrupts it.
 */
type Stage = "closed" | "ready" | "open" | "gone";
const SHORTEST = 3200, LONGEST = 4200; // the doors open in between, once the banner's pictures are decoded

function Door({ side }: { side: "l" | "r" }) {
  return (
    <div className={`l-door l-door--${side}`}>
      <div className="l-panel">
        {["jali", "fill", "outer", "inner"].map((n) => <img key={n} className={`l-${n}`} src={`/loader/${n}-${side}.svg`} alt="" />)}
      </div>
      <i className="l-edge" />
    </div>
  );
}

export default function Darshan() {
  const home = usePathname() === "/";
  const [stage, setStage] = useState<Stage>(home ? "closed" : "gone");
  const word = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const still = prefersStill();
    let timer = 0, raf = 0, dead = false;
    const after = (ms: number, next: Stage) => { timer = window.setTimeout(() => setStage(next), ms); };
    if (stage === "closed") {
      // let the page settle for two frames, so the first movement is not cut short
      raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => setStage("ready")); });
    } else if (stage === "ready") {
      const from = performance.now();
      const pictures = [...document.querySelectorAll<HTMLImageElement>(".hero img")].map((i) => i.decode().catch(() => {}));
      Promise.race([Promise.all(pictures), new Promise((r) => setTimeout(r, LONGEST))]).then(() => {
        if (!dead) after(Math.max(0, (still ? 900 : SHORTEST) - (performance.now() - from)), "open");
      });
    } else if (stage === "open") {
      document.documentElement.classList.add("darshan-played");
      const img = word.current!, to = document.querySelector(".hero-braj")?.getBoundingClientRect();
      if (to && !still) img.style.transform = `translate(${to.left - img.offsetLeft}px,${to.top - img.offsetTop}px) scale(${to.width / img.offsetWidth})`;
      after(still ? 300 : 2440, "gone");
    } else window.dispatchEvent(new Event("darshan:gone"));
    return () => { dead = true; cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [stage]);

  const waiting = stage !== "open" && stage !== "gone";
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
    <div className="darshan" data-stage={stage} data-open={stage === "open" || undefined} role="status" aria-label="Loading the Laadli Group website">
      <Door side="l" /><Door side="r" />
      <img className="l-pearls" src="/art/pearls.webp" width={1440} height={480} alt="" />
      <img ref={word} className="l-word" src="/art/lettering.webp" width={1100} height={733} alt="" fetchPriority="high" />
      <img className="l-logo" src="/loader/logo.webp" width={600} height={307} alt="" fetchPriority="high" />
      <div className="l-line"><i /></div>
    </div>
  );
}
