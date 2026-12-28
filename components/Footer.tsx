import Link from "next/link";
import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-in">
        <div className="footer-brand"><p className="t-card gold">Laadli Group</p><p className="t-body">Where dreams come home</p>
          <ul className="footer-social">{site.social.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noopener">{s.label}</a></li>)}</ul></div>
        <div><h2>Corporate office</h2><p>Near Omaxe Eternity, Vrindavan</p><p>Uttar Pradesh 281121</p></div>
        <div><h2>Contact</h2><p><a href={site.phone.href}>{site.phone.display}</a></p><p><a href={`mailto:${site.email}`}>{site.email}</a></p></div>
        <div><h2>Explore</h2><p><Link href="/#properties">Properties</Link></p><p><Link href="/#amenities">Amenities</Link></p><p><Link href="/#location">Location</Link></p></div>
        <a href="#top" className="btn btn--light">Back to top</a>
      </div>
      <div className="footer-base">
        <p>© 2026 {site.legalName}. Images are artistic renderings and plans may change.</p>
        <p><Link href="/privacy-policy/">Privacy Policy</Link><Link href="/terms-of-use/">Terms of Use</Link><Link href="/disclaimer/">Disclaimer</Link></p>
      </div>
    </footer>
  );
}
