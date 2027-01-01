// Stoppar bygget om innehållet inte hänger ihop: varje belägg, källa, led, lins, profil, bild och
// artikel som nämns ska finnas, varje belägg ska ha ett ordagrant utdrag och varje diagram ska stämma.
import fs from "node:fs";
import path from "node:path";

const LINSER = new Set([
  "llm_model", "image_model", "video_model", "voice_model", "music_model",
  "agent_harness", "ai_app", "ai_lab", "ai_hardware", "robotics_system", "datacenter_project",
  "ai_technique", "ai_regulation", "person_dossier",
]);

const las = f => JSON.parse(fs.readFileSync(`content/${f}`, "utf8"));
const mapp = d => fs.readdirSync(`content/${d}`).filter(f => f.endsWith(".json")).map(f => [f.slice(0, -5), las(`${d}/${f}`)]);
const kallor = las("kallor.json"), belagg = las("belagg.json"), led = new Set(las("kedjan.json").map(l => l.id));
const artiklar = new Map(mapp("artiklar")), profiler = new Map(mapp("profiler")), dagar = mapp("dagar");
const fel = [], anvanda = new Set();
const krav = (ok, text) => { if (!ok) fel.push(text); };

for (const [id, b] of Object.entries(belagg)) {
  krav(kallor[b.kalla], `belägg ${id}: källan ${b.kalla} finns inte`);
  krav(b.original?.trim().length > 15, `belägg ${id}: saknar ordagrant utdrag`);
  krav(b.vem?.trim() && b.text?.trim() && b.kontrollerad, `belägg ${id}: saknar avsändare, text eller kontrolldatum`);
}
for (const [id, k] of Object.entries(kallor)) krav(/^https:\/\//.test(k.url) && (k.datum === null || /^\d{4}-\d\d-\d\d$/.test(k.datum)), `källa ${id}: saknar adress, eller datum (null om källan är odaterad)`);

function ga(var_, nod, nyckel = "") {
  if (typeof nod === "string") {
    if (nyckel === "belagg") { anvanda.add(nod); krav(belagg[nod], `${var_}: belägget ${nod} finns inte`); }
    for (const m of nod.matchAll(/\[\[([^\]|]+)\|([^\]]+)\]\]/g)) { anvanda.add(m[2]); krav(belagg[m[2]], `${var_}: belägget ${m[2]} finns inte`); }
    krav((nod.match(/\[\[/g) ?? []).length === [...nod.matchAll(/\[\[([^\]|]+)\|([^\]]+)\]\]/g)].length, `${var_}: trasig markering i "${nod.slice(0, 60)}"`);
  } else if (Array.isArray(nod)) nod.forEach(n => ga(var_, n, nyckel));
  else if (nod && typeof nod === "object") for (const [k, v] of Object.entries(nod)) ga(var_, v, k);
}

for (const [id, a] of artiklar) {
  krav(a.slug === id, `artikel ${id}: slug är ${a.slug}`);
  krav(led.has(a.led), `artikel ${id}: ledet ${a.led} finns inte`);
  a.profiler.forEach(p => krav(profiler.has(p), `artikel ${id}: profilen ${p} finns inte`));
  const i = a.instrument;
  if (i?.typ === "trappa") {
    const summa = i.delar.reduce((s, d) => s + d.varde, i.fran.varde);
    krav(summa === i.till.varde, `artikel ${id}: delarna ger ${summa}, inte ${i.till.varde}`);
  } else if (i?.typ === "serie") {
    krav(i.tak > 0 && Array.isArray(i.serier) && i.serier.length > 0, `artikel ${id}: serien saknar tak eller poster`);
  } else if (i?.typ === "matris") {
    krav(Array.isArray(i.kolumner) && i.kolumner.length > 0 && Array.isArray(i.rader) && i.rader.length > 0, `artikel ${id}: matrisen saknar kolumner eller rader`);
    i.rader?.forEach(r => {
      krav(r.varden?.length === i.kolumner?.length, `artikel ${id}: matrisrad "${r.namn}" har ${r.varden?.length} värden, väntat ${i.kolumner?.length}`);
      if (r.profil) krav(profiler.has(r.profil), `artikel ${id}: matrisradens profil ${r.profil} finns inte`);
    });
  } else if (i?.typ === "panel") {
    krav(Array.isArray(i.rutor) && i.rutor.length >= 2 && i.rutor.length <= 4, `artikel ${id}: panelen ska ha 2–4 rutor`);
    for (const r of i.rutor ?? []) {
      const m = r.matare;
      krav(r.namn && r.varde && r.belagg, `artikel ${id}: rutan "${r.namn}" saknar namn, värde eller belägg`);
      if (m?.slag === "kalender") krav(m.dagar?.length >= 4 && m.dagar.length <= 8 && m.markerade?.length && m.markerade.every(d => m.dagar.includes(d)), `artikel ${id}: kalendern behöver 4–8 dagar och markerade dagar bland dem`);
      else if (m?.slag === "lampa") krav(typeof m.pa === "boolean", `artikel ${id}: lampan saknar på/av`);
      else if (m?.slag === "visare") krav((m.lage === null || (m.lage >= 0 && m.lage <= 1)) && m.min && m.max, `artikel ${id}: visaren behöver läge 0–1 eller null, samt min och max`);
      else krav(false, `artikel ${id}: okänd mätare i rutan "${r.namn}"`);
    }
  } else if (i?.typ === "flode") {
    krav(Array.isArray(i.steg) && i.steg.length >= 2, `artikel ${id}: flödet behöver minst 2 steg`);
  }
  for (const b of a.block ?? []) {
    if (b.typ === "bild") {
      krav(kallor[b.kalla], `artikel ${id}: bildens källa ${b.kalla} finns inte`);
      krav(b.alt?.trim() && b.text?.trim(), `artikel ${id}: bilden saknar alt-text eller bildtext`);
      const lokal = typeof b.src === "string" && b.src.startsWith("/bilder/");
      const extern = typeof b.src === "string" && /^https:\/\//.test(b.src);
      krav(lokal || extern, `artikel ${id}: bildens src ska börja med /bilder/ eller https://`);
      if (lokal) krav(fs.existsSync(path.join("public", b.src)), `artikel ${id}: bildfilen public${b.src} saknas`);
    }
  }
  const f = a.forklaringar;
  if (f) {
    krav(f.fraga?.trim() && f.slutsats?.trim() && f.skolor?.length >= 2 && f.provningar?.length, `artikel ${id}: förklaringarna behöver fråga, slutsats, minst två förklaringar och en prövning`);
    for (const p of f.provningar ?? []) {
      krav(["stammer", "stammer-inte", "delvis", "oavgjort"].includes(p.utfall), `artikel ${id}: okänt utfall "${p.utfall}"`);
      krav(p.domar?.length && p.domar.every(d => f.skolor[d.skola] && ["for", "emot", "delvis", "obestamd"].includes(d.dom)), `artikel ${id}: prövningen "${p.pastaende}" dömer en förklaring som inte finns`);
      krav(p.slag !== "matning" || p.utfall === "oavgjort" || p.punkter?.length, `artikel ${id}: mätningen "${p.pastaende}" har ett utfall men inga tal`);
      krav((p.utfall === "oavgjort") === p.domar?.every(d => d.dom === "obestamd"), `artikel ${id}: domarna i "${p.pastaende}" följer inte av utfallet`);
    }
  }
  if (a.teknik) krav(a.teknik.titel && a.teknik.steg?.length >= 2 && a.teknik.avvagning && a.teknik.begransning, `artikel ${id}: teknikförklaringen är inte hel`);
  ga(`artikel ${id}`, a);
}
for (const [id, p] of profiler) {
  krav(p.id === id && led.has(p.led), `profil ${id}: fel id eller led`);
  if (p.lins) krav(LINSER.has(p.lins), `profil ${id}: okänd lins ${p.lins}`);
  p.andringar.forEach(x => krav(!x.artikel || artiklar.has(x.artikel), `profil ${id}: artikeln ${x.artikel} finns inte`));
  ga(`profil ${id}`, p);
}
krav(dagar.length, "ingen dag i content/dagar");
for (const [id, d] of dagar) {
  krav(d.datum === id, `dag ${id}: datum är ${d.datum}`);
  [d.huvud, ...d.nytt].forEach(s => krav(artiklar.has(s), `dag ${id}: artikeln ${s} finns inte`));
  d.uppdaterat.forEach(s => krav(profiler.has(s) || artiklar.has(s), `dag ${id}: ${s} finns inte`));
  d.signaler.forEach(s => krav(led.has(s.led) && /^https:\/\//.test(s.url), `dag ${id}: signalen "${s.titel}" har fel led eller adress`));
}
for (const id of Object.keys(belagg)) if (!anvanda.has(id)) console.log(`obs: belägget ${id} används inte`);
if (fel.length) { console.error(`Innehållet håller inte:\n- ${fel.join("\n- ")}`); process.exit(1); }
console.log(`Innehållet håller: ${artiklar.size} artiklar, ${profiler.size} profiler, ${Object.keys(belagg).length} belägg, ${Object.keys(kallor).length} källor, ${dagar.length} dagar`);
