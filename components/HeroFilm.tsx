"use client";
import { useEffect, useRef } from "react";
import { prefersStill } from "@/lib/hooks";

/** Silent looping hero film. The poster is the film's own first frame, so it opens straight on the film. */
export function HeroFilm({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    if (prefersStill()) return;
    v.muted = true; // browsers only autoplay muted video
    const play = () => { v.play().catch(() => {}); };
    play();
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) play(); else v.pause(); }, { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className="prop-hero-film" src={src} poster={src.replace(".mp4", ".webp")} muted loop playsInline preload="auto" aria-label={label} />;
}
