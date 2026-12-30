import { artiklar, dagar, kedjan, profiler, sajt } from "@/lib/innehall";
import { linsMeta } from "@/lib/linser";

export const dynamic = "force-static";

export function GET() {
  const aktivaLinser = [...new Set(profiler.map(p => p.lins).filter((x): x is NonNullable<typeof x> => Boolean(x)))];
  const lines: string[] = [
    `# ${sajt.namn}`,
    "",
    `> ${sajt.beskrivning}`,
    "",
    `- Webbplats: ${sajt.url}`,
    `- Ansvarig: ${sajt.ansvarig}`,
    `- Metod: Varje markerat påstående har ett ordagrant originalutdrag i källregistret (${sajt.url}/belagg).`,
    `- Fullständig maskinläsbar utgåva: ${sajt.url}/llms-full.txt`,
    `- RSS: ${sajt.url}/rss.xml`,
    `- Sitemap: ${sajt.url}/sitemap.xml`,
    "",
    "## Avdelningar",
    ...kedjan.map(l => `- [${l.namn}](${sajt.url}/led/${l.id}): ${l.text}`),
    "",
    "## Artiklar",
    ...artiklar.map(a => `- [${a.rubrik}](${sajt.url}/artikel/${a.slug}) (${a.uppdaterad}, ${a.led}): ${a.ingress}`),
    "",
    "## Levande profiler",
    ...profiler.map(p => {
      const m = linsMeta(p.lins);
      const nyckel = p.lage.slice(0, 3).map(l => `${l.namn}: ${l.varde}`).join(" · ");
      return `- [${p.namn}](${sajt.url}/profil/${p.id})${m ? ` [${m.namn}]` : ""}: ${p.roll}${nyckel ? ` (${nyckel})` : ""}`;
    }),
    "",
  ];
  if (aktivaLinser.length) {
    lines.push("## Jämförelser per lins");
    for (const id of aktivaLinser) {
      const m = linsMeta(id);
      if (m) lines.push(`- [${m.plural}](${sajt.url}/jamfor/${m.id}): ${m.beskrivning}`);
    }
    lines.push("");
  }
  lines.push("## Arkiv & transparens");
  lines.push(`- [Alla profiler](${sajt.url}/profiler)`);
  lines.push(`- [Alla belägg](${sajt.url}/belagg)`);
  lines.push(`- [Rättelser](${sajt.url}/rattelser)`);
  lines.push(`- [Så görs tidningen](${sajt.url}/om)`);
  for (const d of dagar.slice(0, 14)) lines.push(`- [Förstasidan ${d.datum}](${sajt.url}/dag/${d.datum})`);

  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
