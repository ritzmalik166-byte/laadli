"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { nav } from "@/lib/site";

export default function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const wide = window.matchMedia("(min-width:1024px)"), shut = () => setOpen(false);
    window.addEventListener("keydown", esc); wide.addEventListener("change", shut);
    return () => { window.removeEventListener("keydown", esc); wide.removeEventListener("change", shut); document.documentElement.classList.remove("menu-open"); };
  }, [open]);
  return (
    <header className="header" data-open={open || undefined}>
      <Link href="/" className="header-logo" aria-label="Laadli Group, home" onClick={() => setOpen(false)}><img src="/art/logo.webp" width={68} height={68} alt="" /></Link>
      <nav id="menu" className="menu" aria-label="Main">
        {nav.map((n) => <Link key={n.href} href={n.href} className="plate" onClick={() => setOpen(false)}><span>{n.label}</span></Link>)}
      </nav>
      <Link href="/#visit" className="btn btn--maroon header-cta" onClick={() => setOpen(false)}>Book a site visit</Link>
      <button type="button" className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}><i /><i /></button>
    </header>
  );
}
