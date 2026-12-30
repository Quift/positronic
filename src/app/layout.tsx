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
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#EFF2F2" }, { media: "(prefers-color-scheme: dark)", color: "#11181C" }] };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="sv"><body>{children}</body></html>;
}
