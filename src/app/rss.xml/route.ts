import { artiklar, sajt } from "@/lib/innehall";

export const dynamic = "force-static";
const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function GET() {
  const poster = artiklar.map(a => `<item><title>${x(a.rubrik)}</title><link>${sajt.url}/artikel/${a.slug}</link><guid>${sajt.url}/artikel/${a.slug}</guid><pubDate>${new Date(a.publicerad + "T06:00:00Z").toUTCString()}</pubDate><description>${x(a.ingress)}</description></item>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${sajt.namn}</title><link>${sajt.url}</link><description>${x(sajt.beskrivning)}</description><language>sv</language>${poster}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
