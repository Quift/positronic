// Stoppar bygget om innehållet inte hänger ihop: varje belägg, källa, led, profil och artikel som nämns ska finnas,
// och varje belägg ska ha ett ordagrant utdrag. Körs före varje bygge.
import fs from "node:fs";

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
/** Ett diagram får inte vilseleda: skalan börjar på noll, rymmer värdena och har en enhet. */
function skala(var_, i, varden) {
  krav(i.enhet?.trim(), `${var_}: diagrammet saknar enhet`);
  krav(Array.isArray(i.streck) && i.streck[0] === 0 && i.streck.every((s, n) => s <= i.tak && (n === 0 || s > i.streck[n - 1])), `${var_}: skalstrecken ska börja på noll, stiga och rymmas under taket`);
  krav(varden.every(v => v >= 0 && v <= i.tak), `${var_}: skalan rymmer inte värdena`);
  krav(!i.titel?.endsWith(`, ${i.enhet}`), `${var_}: enheten ska inte stå i titeln, den läggs till`);
}
function gang(var_, i) {
  const n = i.steg?.length ?? 0;
  krav(n >= 3 && n <= 5, `${var_}: ett förlopp har tre till fem steg`);
  krav(i.parter?.length === 2 && i.steg?.every(s => s.part === 0 || s.part === 1), `${var_}: ett förlopp går mellan två parter`);
  krav(Number.isInteger(i.nu) && i.nu >= 0 && i.nu < n - 1, `${var_}: ett förlopp har något bakom sig och något framför sig`);
  krav(i.steg?.every((s, m) => s.datum?.trim() && (m > i.nu || s.belagg)), `${var_}: varje steg har datum, och det som har hänt har ett belägg`);
}
for (const [id, a] of artiklar) {
  krav(a.slug === id, `artikel ${id}: slug är ${a.slug}`);
  krav(led.has(a.led), `artikel ${id}: ledet ${a.led} finns inte`);
  a.profiler.forEach(p => krav(profiler.has(p), `artikel ${id}: profilen ${p} finns inte`));
  const i = a.instrument;
  if (i?.typ === "forlopp") gang(`artikel ${id}`, i);
  if (i?.typ === "trappa") {
    skala(`artikel ${id}`, i, [i.fran.varde, i.till.varde]);
    const summa = i.delar.reduce((s, d) => s + d.varde, i.fran.varde);
    krav(summa === i.till.varde, `artikel ${id}: delarna ger ${summa}, inte ${i.till.varde}`);
  }
  for (const b of a.block) {
    if (b.typ === "figur") {
      skala(`artikel ${id}, diagrammet ${b.titel}`, b, [...b.rader.map(r => r.varde), ...(b.mal ? [b.mal.varde] : [])]);
      krav(b.kallor?.length && b.kallor.every(k => k.belagg), `artikel ${id}: diagrammet ${b.titel} saknar källa`);
    }
    if (b.typ === "bild") krav(b.alt?.trim() && b.text?.trim() && b.fotograf?.trim() && b.bredd > 0 && b.hojd > 0 && fs.existsSync(`public${b.src}`), `artikel ${id}: bilden ${b.src} saknar fil, mått, alt-text, bildtext eller fotograf`);
  }
  ga(`artikel ${id}`, a);
}
for (const [id, p] of profiler) {
  krav(p.id === id && led.has(p.led), `profil ${id}: fel id eller led`);
  p.andringar.forEach(x => krav(!x.artikel || artiklar.has(x.artikel), `profil ${id}: artikeln ${x.artikel} finns inte`));
  if (p.instrument) skala(`profil ${id}`, p.instrument, p.instrument.serier.map(s => s.varde));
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
