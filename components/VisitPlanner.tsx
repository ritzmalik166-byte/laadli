"use client";
import { useRef, useState, type FormEvent } from "react";
import Words from "./Words";
import { properties } from "@/lib/properties";
import { site } from "@/lib/site";
import { sendEnquiry, validEmail, validPhone } from "@/lib/submit";
import LivingArt from "./LivingArt";
import FlyingPeacock from "./FlyingPeacock";
import { emit, Field, SendFailed } from "./Overlays";
import { useRow } from "@/lib/hooks";
import { Photo, Section, SliderControls } from "./ui";

const slots = ["Weekday morning", "Weekday evening", "Weekend morning", "Weekend evening"];

export default function VisitPlanner() {
  const [step, setStep] = useState(0);
  const [community, setCommunity] = useState("");
  const [slot, setSlot] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const row = useRow<HTMLDivElement>();
  const panel = useRef<HTMLDivElement>(null);
  const to = (s: number) => { setStep(s); setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-on] h3")?.focus({ preventScroll: true }), 60); };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form), get = (k: string) => String(data.get(k) ?? "").trim();
    if (get("_honey")) return;
    const err: Record<string, string> = {};
    if (!get("name")) err.name = "Please enter your name.";
    if (!validPhone(get("phone"))) err.phone = "Please enter a valid phone number.";
    if (get("email") && !validEmail(get("email"))) err.email = "Please check the email address.";
    setErrors(err);
    if (Object.keys(err).length) { form.querySelector<HTMLElement>(`[name="${Object.keys(err)[0]}"]`)?.focus(); return; }
    setStatus("sending");
    try {
      await sendEnquiry(`Site visit request: ${community}`, { Name: get("name"), Phone: get("phone"), Email: get("email") || "Not given", Community: community, "Preferred time": slot });
      form.reset(); setStatus("idle"); setStep(0); setCommunity(""); setSlot(""); emit("thanks");
    } catch { setStatus("failed"); }
  };
  const pane = (i: number) => ({ className: "plan-step", "data-on": step === i || undefined, "data-side": i < step ? "left" : "right", inert: step !== i });

  return (
    <Section id="visit" className="visit texture" label="Book a site visit">
      <i className="visit-fill" aria-hidden />
      <div className="visit-peacock">
        <img className="art-shadow" src="/art/peacock-shadow.webp" width={420} height={236} alt="" loading="lazy" />
        <LivingArt preset="peacock" width={1536} height={864} alt="" />
        <FlyingPeacock />
      </div>
      <div className="stage visit-stage">
        <div className="visit-text">
          <h2 className="t-section"><Words>See the Land. Imagine What You Could Build.</Words></h2>
          <p className="t-lead silver reveal">Tell us when you would like to visit. Our team will confirm the date and details. Prefer to talk? Call us.</p>
          <a className="t-card gold reveal" href={site.phone.href}>{site.phone.display}</a>
        </div>
        <div ref={panel} className="planner reveal">
          <div className="planner-bars" aria-hidden>{[0, 1, 2].map((i) => <i key={i} data-on={i <= step || undefined} />)}</div>
          <p className="t-small bronze" aria-live="polite">Step {step + 1} of 3</p>
          <div className="planner-steps">
            <div {...pane(0)}>
              <h3 className="t-card" tabIndex={-1}>Which project are you interested in?</h3>
              <div ref={row.ref} className="choice-photos">{properties.map((p) => (
                <button key={p.slug} type="button" className="choice choice--photo" aria-pressed={community === p.name} onClick={() => { setCommunity(p.name); to(1); }}>
                  <Photo name={`visit-${p.slug.replace("laadli-", "")}`} w={400} h={688} alt="" sizes="360px" /><span>{p.short}</span>
                </button>))}
              </div>
              <SliderControls className="choice-controls" tone="blue" names={properties.map((p) => p.name)} at={row.at} to={row.to} what="community" />
            </div>
            <div {...pane(1)}>
              <h3 className="t-card" tabIndex={-1}>When would you prefer to visit?</h3>
              <div className="choice-times">{slots.map((s) => <button key={s} type="button" className="choice" aria-pressed={slot === s} onClick={() => { setSlot(s); to(2); }}>{s}</button>)}</div>
            </div>
            <form {...pane(2)} onSubmit={submit} noValidate>
              <h3 className="t-card" tabIndex={-1}>Where can we reach you?</h3>
              <Field label="Full name" name="name" placeholder="Enter your name" autoComplete="name" error={errors.name} />
              <div className="form-row">
                <Field label="Phone number" name="phone" type="tel" placeholder="+91" autoComplete="tel" error={errors.phone} />
                <Field label="Email" name="email" type="email" placeholder="you@example.com" autoComplete="email" error={errors.email} />
              </div>
              <input className="honey" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden />
              {status === "failed" && <SendFailed />}
              <button className="btn btn--maroon btn--wide" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Request a Site Visit"}</button>
            </form>
          </div>
          <button type="button" className="planner-back" data-on={step > 0 || undefined} disabled={!step} onClick={() => to(step - 1)}>Back</button>
        </div>
      </div>
    </Section>
  );
}
