"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/lib/site";

export default function Header() {
  const [open, setOpen] = useState(false);
  // Slides away while scrolling down, comes back on any scroll up.
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = scrollY, raf = 0;
    const check = () => {
      raf = 0;
      const y = scrollY, d = y - last;
      if (Math.abs(d) < 6) return;
      setHidden(d > 0 && y > 120);
      last = y;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const wide = window.matchMedia("(min-width:1024px)"), shut = () => setOpen(false);
    window.addEventListener("keydown", esc); wide.addEventListener("change", shut);
    return () => { window.removeEventListener("keydown", esc); wide.removeEventListener("change", shut); document.documentElement.classList.remove("menu-open"); };
  }, [open]);
  // The bar has no colour of its own: it takes the colour of whatever is behind it.
  const bar = useRef<HTMLElement>(null), path = usePathname();
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = bar.current!, y = el.offsetHeight / 2;
      const under = [...document.querySelectorAll<HTMLElement>(".walk,.loc,.story,.prop-body,.legal")].find((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
      el.dataset.tone = under && !under.querySelector('.story-in[data-at="2"]') ? "light" : "dark";
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(read); };
    const day = new MutationObserver(ask), scene = document.querySelector(".story-in");
    if (scene) day.observe(scene, { attributes: true, attributeFilter: ["data-at"] });
    ask(); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
    return () => { cancelAnimationFrame(raf); day.disconnect(); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, [path]);
  return (
    <header ref={bar} className="header" data-open={open || undefined} data-hidden={(hidden && !open) || undefined}>
      <Link href="/" className="header-logo" aria-label="Laadli Group, home" onClick={() => setOpen(false)}><img src="/art/logo.webp" width={68} height={68} alt="" /></Link>
      <nav id="menu" className="menu" aria-label="Main">
        {nav.map((n) => <Link key={n.href} href={n.href} className="plate" onClick={() => setOpen(false)}><span>{n.label}</span></Link>)}
        <div className="menu-foot">
          <Link href="/#visit" className="btn btn--gold" onClick={() => setOpen(false)}>Book a site visit</Link>
          <a href={site.phone.href} className="menu-call">Call {site.phone.display}</a>
        </div>
      </nav>
      <Link href="/#visit" className="btn btn--gold header-cta" onClick={() => setOpen(false)}>Book a site visit</Link>
      <button type="button" className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}><i /><i /><i /></button>
    </header>
  );
}
