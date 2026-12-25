import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import InlineScript from "@/components/InlineScript";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import { site } from "@/lib/site";
import "./globals.css";

const display = localFont({ src: "./fonts/gasoek-one.woff2", weight: "400", display: "swap", variable: "--font-display", adjustFontFallback: "Arial" });
const text = localFont({ src: "./fonts/schibsted-grotesk.woff2", weight: "400 900", display: "swap", variable: "--font-text" });

const description = "Portfolio of Saif Ibrahim, an AI/ML engineer in Hyderabad. See Dawat, a food ordering app you talk to, RipWatch, a rip current detector, and Stock AI Analyst, an honest SENSEX study.";
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Saif Ibrahim, AI/ML engineer", template: "%s | Saif Ibrahim" },
  description,
  openGraph: { type: "website", siteName: site.name, images: ["/img/share.jpg"] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#360D24", colorScheme: "light" };

/**
 * Before the first paint: turn the scroll scenes on unless reduced motion is set, and play the intro once per session.
 * Both undo themselves on a timer, so a script that fails to load can never hide the page.
 */
const boot = `(function(){var d=document.documentElement.dataset;try{
if(!matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 560px)").matches)return;
d.motion="on";setTimeout(function(){if(!window.__live)delete d.motion},8000);
if(location.pathname==="/"&&!sessionStorage.getItem("intro")){sessionStorage.setItem("intro","1");d.intro="on";setTimeout(function(){delete d.intro},1400)}
}catch(e){}})()`;

/** Without scripts, controls that would do nothing are hidden and the phone pill shows its links. */
const noScript = ".switch,.dots-pick,.film-keys,.mail button{display:none!important}@media(max-width:760px){.nav-menu,.nav-name{display:none!important}.nav-links{display:flex!important}.nav-links a{padding:0 9px}.nav-pill{width:auto}}";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head><InlineScript html={boot} /><noscript><style>{noScript}</style></noscript></head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <Nav />
        <main id="main">{children}</main>
        <footer data-tone="dark">
          <p>Saif Ibrahim, Hyderabad, India</p>
          <ul><li><a href={site.github}>GitHub</a></li><li><a href={site.linkedin}>LinkedIn</a></li><li><a href="https://x.com/saif_ibrahim_up">X</a></li><li><a href="https://www.instagram.com/nextgen.saif/">Instagram</a></li></ul>
        </footer>
      </body>
    </html>
  );
}
