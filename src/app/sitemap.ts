import type { MetadataRoute } from "next";
import { artiklar, dagar, kedjan, profiler, sajt } from "@/lib/innehall";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const rad = (vag: string, lastModified = dagar[0].datum) => ({ url: sajt.url + vag, lastModified });
  const aktivaLinser = [...new Set(profiler.map(p => p.lins).filter((x): x is NonNullable<typeof x> => Boolean(x)))];
  return [
    rad("/"),
    rad("/profiler"),
    ...dagar.map(d => rad(`/dag/${d.datum}`, d.datum)),
    ...artiklar.map(a => rad(`/artikel/${a.slug}`, a.uppdaterad)),
    ...profiler.map(p => rad(`/profil/${p.id}`, p.andringar[0].datum)),
    ...kedjan.map(l => rad(`/led/${l.id}`)),
    ...aktivaLinser.map(l => rad(`/jamfor/${l}`)),
    rad("/om"),
    rad("/rattelser"),
    rad("/belagg"),
  ];
}
