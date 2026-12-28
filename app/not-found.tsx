import Link from "next/link";
export default function NotFound() {
  return <section className="lost texture"><h1 className="t-section">This path does not lead home</h1><p className="t-lead silver">The page you are looking for has moved or does not exist.</p><Link href="/" className="btn btn--plate">Back to the website</Link></section>;
}
