"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { budgets, site } from "@/lib/site";
import { properties } from "@/lib/properties";
import { sendEnquiry, validPhone } from "@/lib/submit";

type Name = "enquire" | "thanks" | "film";
/** Opens one of the site overlays from anywhere. */
export const emit = (name: Name, community?: string) => window.dispatchEvent(new CustomEvent("laadli:overlay", { detail: { name, community } }));

function Overlay({ open, onClose, className, label, children }: { open: boolean; onClose: () => void; className: string; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`overlay ${className}`} aria-label={label} onClose={onClose} onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="overlay-panel">
        {children}
        <button type="button" className="overlay-close" aria-label="Close" onClick={onClose}>
          <img src={`/icons/close-${className === "film" ? "light" : "dark"}.svg`} width={20} height={20} alt="" />
        </button>
      </div>
    </dialog>
  );
}

export default function Overlays() {
  const [name, setName] = useState<Name | null>(null);
  const [community, setCommunity] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const close = (n: Name) => setName((cur) => (cur === n ? null : cur));

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ name: Name; community?: string }>).detail;
      if (d.name === "enquire") { setCommunity(d.community ?? ""); setErrors({}); setStatus("idle"); }
      setName(d.name);
    };
    window.addEventListener("laadli:overlay", on);
    return () => window.removeEventListener("laadli:overlay", on);
  }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form), get = (k: string) => String(data.get(k) ?? "").trim();
    if (get("_honey")) return;
    const err: Record<string, string> = {};
    if (!get("name")) err.name = "Please enter your name.";
    if (!validPhone(get("phone"))) err.phone = "Please enter a valid phone number.";
    setErrors(err);
    if (Object.keys(err).length) { form.querySelector<HTMLElement>(`[name="${Object.keys(err)[0]}"]`)?.focus(); return; }
    setStatus("sending");
    try {
      await sendEnquiry(`Website enquiry: ${community || "Laadli Group"}`, { Name: get("name"), Phone: get("phone"), Community: community || "Not specified", Budget: get("budget") || "Not specified" });
      form.reset(); setStatus("idle"); setName("thanks");
    } catch { setStatus("failed"); }
  };

  return (
    <>
      <Overlay open={name === "enquire"} onClose={() => close("enquire")} className="enquire" label="Enquiry form">
        <form className="form" onSubmit={submit} noValidate>
          <h2 className="t-card">Tell us where to reach you</h2>
          <p className="t-body dusk">We will call you back with prices, plot availability and a time to visit.</p>
          <Field label="Full name" name="name" placeholder="Enter your name" autoComplete="name" error={errors.name} />
          <div className="form-row">
            <Field label="Phone number" name="phone" type="tel" placeholder="+91" autoComplete="tel" error={errors.phone} />
            <label className="field"><span>Community</span>
              <select name="community" value={community} onChange={(e) => setCommunity(e.target.value)} data-empty={!community || undefined}>
                <option value="">Choose a community</option>
                {properties.map((p) => <option key={p.slug}>{p.name}</option>)}
              </select>
            </label>
          </div>
          <label className="field"><span>Budget</span>
            <select name="budget" defaultValue=""><option value="">Choose a budget</option>{budgets.map((b) => <option key={b}>{b}</option>)}</select>
          </label>
          <input className="honey" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden />
          {status === "failed" && <SendFailed />}
          <button className="btn btn--maroon btn--wide" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Request a call back"}</button>
          <p className="t-mini dusk">By submitting, you agree to be contacted by Laadli Group and accept our <Link href="/privacy-policy/" onClick={() => close("enquire")}>Privacy Policy</Link>.</p>
        </form>
      </Overlay>

      <Overlay open={name === "thanks"} onClose={() => close("thanks")} className="thanks" label="Thank you">
        <div className="thanks-body">
          <span className="pendant pendant--temple" aria-hidden />
          <h2 className="t-card">Thank you. We will call you soon.</h2>
          <p className="t-body dusk">Our team will contact you to discuss your selected project and confirm the next steps.</p>
          <button type="button" className="btn btn--maroon" onClick={() => close("thanks")}>Back to the website</button>
        </div>
      </Overlay>

      <Overlay open={name === "film"} onClose={() => close("film")} className="film" label="Laadli Govindvan walkthrough film">
        {name === "film" && (
          <video
            src="https://otherassets.blob.core.windows.net/rmw/Laadli%20GovindVan%204k%20Walkthrough%20(1)%20(1).mp4"
            controls
            autoPlay
            playsInline
            preload="metadata"
          />
        )}
      </Overlay>
    </>
  );
}

export function SendFailed() {
  return <p className="form-error" role="alert">Your request could not be sent just now. Please call us on <a href={site.phone.href}>{site.phone.display}</a>.</p>;
}

export function Field({ label, name, error, ...rest }: { label: string; name: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="field"><span>{label}</span>
      <input name={name} aria-invalid={!!error} {...rest} />
      {error && <em role="alert">{error}</em>}
    </label>
  );
}
