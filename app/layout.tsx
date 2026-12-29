import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Darshan from "@/components/Darshan";
import Overlays from "@/components/Overlays";
import ScrollMotion from "@/components/ScrollMotion";
import { site } from "@/lib/site";
import "./globals.css";

const font = Montserrat({ subsets: ["latin"], variable: "--font", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Laadli Group | Live in the rhythm of Braj", template: "%s | Laadli Group" },
  description: site.description,
  openGraph: { title: "Laadli Group | Live in the rhythm of Braj", description: site.description, images: ["/og.jpg"], type: "website", siteName: site.name },
};
export const viewport: Viewport = { themeColor: "#020f33" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable} data-scroll-behavior="smooth">
      <body id="top">
        <noscript><style>{`.section .reveal,.section .word,.window,.amen-row li{opacity:1!important;translate:none!important}.darshan{display:none}.hero *{animation-play-state:running!important}`}</style></noscript>
        {/* start the hero film on its first frames, before the app script arrives; anyone who prefers no motion keeps the still */}
        <script dangerouslySetInnerHTML={{ __html: `document.addEventListener("loadedmetadata",function(e){var v=e.target;if(!v.autoplay)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches){v.autoplay=false;v.pause()}else{v.muted=true;v.play().catch(function(){})}},true)` }} />
        <Darshan />
        {/* if the app script never arrives, the curtain still opens */}
        <script dangerouslySetInnerHTML={{ __html: `setTimeout(function(){document.documentElement.classList.add("darshan-over")},12000)` }} />
        <Header />
        <main>{children}</main>
        <Footer />
        <Overlays />
        <ScrollMotion />
      </body>
    </html>
  );
}
