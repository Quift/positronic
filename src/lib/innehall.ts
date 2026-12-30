// Allt innehåll läses ur content/ när sajten byggs. scripts/kontroll.mjs har redan prövat att det hänger ihop.
import fs from "node:fs";
import path from "node:path";
import type { Artikel, Belagg, BelaggMedKalla, Dag, Kalla, Led, Profil, Rattelse } from "./typer";

const ROT = path.join(process.cwd(), "content");
const las = <T,>(f: string): T => JSON.parse(fs.readFileSync(path.join(ROT, f), "utf8"));
const mapp = <T,>(d: string): T[] => fs.readdirSync(path.join(ROT, d)).filter(f => f.endsWith(".json")).map(f => las<T>(`${d}/${f}`));

export const sajt = las<{ namn: string; url: string; status: "utkast" | "publik"; beskrivning: string; ansvarig: string }>("sajt.json");
export const kedjan = las<Led[]>("kedjan.json");
export const kallor = las<Record<string, Kalla>>("kallor.json");
export const artiklar = mapp<Artikel>("artiklar").sort((a, b) => b.uppdaterad.localeCompare(a.uppdaterad));
export const profiler = mapp<Profil>("profiler").sort((a, b) => a.namn.localeCompare(b.namn, "sv"));
export const dagar = mapp<Dag>("dagar").sort((a, b) => b.datum.localeCompare(a.datum));
export const rattelser = las<Rattelse[]>("rattelser.json");
export const belagg: Record<string, BelaggMedKalla> = Object.fromEntries(
  Object.entries(las<Record<string, Belagg>>("belagg.json")).map(([id, b]) => [id, { ...b, id, k: kallor[b.kalla] }]));

export const artikel = (slug: string) => artiklar.find(a => a.slug === slug)!;
export const profil = (id: string) => profiler.find(p => p.id === id)!;
export const ledet = (id: string) => kedjan.find(l => l.id === id)!;

/** Beläggen som ett stycke innehåll använder, i den ordning läsaren möter dem. */
export function belaggI(nod: unknown): BelaggMedKalla[] {
  const ids = [...JSON.stringify(nod).matchAll(/\|([a-z0-9-]+)\]\]|"belagg":"([a-z0-9-]+)"/g)].map(m => m[1] ?? m[2]);
  return [...new Set(ids)].map(id => belagg[id]);
}
