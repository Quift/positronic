import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { sajt } from "@/lib/innehall";
import "./typsnitt.css";
import "./positronic.css";

export const metadata: Metadata = {
  metadataBase: new URL(sajt.url),
  title: { default: `${sajt.namn}: tekniken bakom AI`, template: `%s | ${sajt.namn}` },
  description: sajt.beskrivning,
  robots: sajt.status === "utkast" ? { index: false, follow: false } : undefined,
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
  openGraph: { siteName: sajt.namn, locale: "sv_SE", type: "website", images: [{ url: "/og/default.png", width: 1200, height: 630, alt: sajt.namn }] },
  twitter: { card: "summary_large_image", images: ["/og/default.png"] },
};
export const viewport: Viewport = { themeColor: "#E7E5E0" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="sv" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: "try{document.documentElement.dataset.ton=localStorage.getItem('ton')||'ljus'}catch(e){}" }} /></head>
    <body>{children}</body></html>;
}
