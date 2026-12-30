import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo, Section } from "@/components/ui";
import { HeroFilm } from "@/components/HeroFilm";
import { Walkthrough } from "@/components/Walkthrough";
import { properties } from "@/lib/properties";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => properties.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = properties.find((x) => x.slug === slug);
  return p ? { title: `${p.name}, ${p.tagline}`, description: p.description, alternates: { canonical: `/properties/${slug}/` } } : {};
}

export default async function PropertyPage({ params }: Props) {
  const { slug } = await params;
  const p = properties.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <div className="prop">
      <section className="prop-hero" aria-label={p.name}>
        {p.film
          ? <HeroFilm key={p.film} src={p.film} label={`Film of ${p.name}`} />
          : <Photo name={p.image} alt={`Artist's impression of ${p.name}`} eager />}
        <div className="prop-hero-in">
          <div><h1 className="t-section">{p.name}</h1><p className="t-lead silver">{p.subtitle}</p></div>
          <div className="actions"><Walkthrough key={p.slug} src={p.walkthrough} poster={`${p.film}.webp`} name={p.name} className="btn btn--gold" /><Link href="/#properties" className="btn btn--light">Back to properties</Link></div>
        </div>
      </section>
      <Section id="facts" className="prop-body" label="Overview">
        <dl className="prop-facts reveal">{p.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
        <p className="t-lead dusk prop-lead reveal">{p.description}</p>
        <div className="prop-gallery reveal">{p.gallery.map((g, i) => <div key={g}><Photo name={g} alt={`${p.name}, artist's impression ${i + 1}`} sizes="(min-width:760px) 50vw, 130vw" /></div>)}</div>
        <p className="t-small dusk">Artist&rsquo;s impressions. Final designs may change.</p>
      </Section>
      {p.about && (
        <Section id="about" className="prop-body prop-about" label="About the project">
          <div className="reveal"><h2 className="t-section">{p.about.title}</h2>{p.about.paragraphs.map((t) => <p key={t} className="t-body dusk">{t}</p>)}</div>
          <ul className="prop-high reveal">{p.highlights!.map((h) => <li key={h.title}><h3 className="t-small-h maroon">{h.title}</h3><p className="t-body">{h.text}</p></li>)}</ul>
        </Section>
      )}
      {p.nearby && (
        <Section id="nearby" className="prop-near texture" label="Amenities and connections">
          <div className="prop-near-in">
            <div className="reveal"><h2 className="t-section">What is close by</h2>
              <ul className="near-list">{p.nearby.map((n) => <li key={n.place}><span>{n.place}</span>{n.minutes != null && <b>{n.minutes} min</b>}</li>)}</ul>
              <p className="t-small silver">Travel times are approximate.</p>
              <a className="btn btn--light" href={p.directions} target="_blank" rel="noopener">Get directions</a></div>
            <div className="reveal"><h2 className="t-section">Planned amenities</h2>
              <ul className="amen-list">{p.amenities!.map((a) => <li key={a}>{a}</li>)}</ul>
              <p className="t-small silver">Amenities are as per the project plan and subject to change.</p></div>
          </div>
        </Section>
      )}
      {p.faqs && (
        <Section id="faqs" className="prop-body prop-faqs" label="Questions">
          <h2 className="t-section reveal">Questions people ask</h2>
          <div className="reveal">{p.faqs.map((f) => <details key={f.q} name="faq"><summary className="t-small-h">{f.q}</summary><p className="t-body dusk">{f.a}</p></details>)}</div>
        </Section>
      )}
      <Section id="closing" className="prop-close texture" label="Book a visit"><h2 className="t-section reveal">{p.slug === "laadli-radhavan" ? "Be Among the First to Discover Radhavan" : `See ${p.name} in person`}</h2><Link href="/#visit" className="btn btn--plate">{p.slug === "laadli-radhavan" ? "Register Interest" : "Book a site visit"}</Link></Section>
    </div>
  );
}
