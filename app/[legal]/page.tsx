import type { Metadata } from "next";
import { notFound } from "next/navigation";
import legal from "@/lib/legal.json"; // copied from laadligroup.com

type Slug = keyof typeof legal;
type Props = { params: Promise<{ legal: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(legal).map((slug) => ({ legal: slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: legal[(await params).legal as Slug]?.title };
}

export default async function LegalPage({ params }: Props) {
  const page = legal[(await params).legal as Slug];
  if (!page) notFound();
  return (
    <article className="legal">
      <h1 className="t-section">{page.title}</h1>
      {page.blocks.map(([tag, text], i) => tag === "h2" ? <h2 key={i} className="t-small-h">{text}</h2> : <p key={i} className={`t-body${tag === "li" ? " legal-li" : ""}`}>{text}</p>)}
    </article>
  );
}
