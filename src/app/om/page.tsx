import type { Metadata } from "next";
import Link from "next/link";
import { Ram } from "@/components/Ram";
import { belagg, kallor, rattelser, sajt } from "@/lib/innehall";

export const metadata: Metadata = { title: "Så görs tidningen", description: "Positronic görs med Publierai. Så här går det till, och så får din bransch en egen tidning." };

const DEMO = "https://publierai.com/sv/demo";
const STEG = [
  ["Bevakar", "Flöden, register och originaldokument läses, så att du slipper."],
  ["Väljer", "Din linje avgör vad som är en nyhet. Allt annat faller bort."],
  ["Skriver", "Artikel, mätare och profiler, i ditt namn och din form."],
  ["Prövar", "En andra körning kontrollerar texten mot originalen. Saknar ett påstående utdrag stannar trycket."],
  ["Trycker", "Sidan går ut, och varje markerat påstående går att öppna."],
];
const FAR = [
  ["Din egen tidning", "Ditt namn, dina färger, din domän. Byggd för din bransch, inte en mall."],
  ["Nyhetsbrevet", "Beslutsfattarna får dig i inkorgen för att de lär sig något."],
  ["Kretsen", "Din bransch diskuterar hos dig, inte på en plattform som säljer deras uppmärksamhet."],
  ["Svaren på din domän", "Guider och förklaringar skrivna för att citeras när någon frågar en AI om din marknad."],
];

export default function Page() {
  const rattade = rattelser.reduce((s, r) => s + r.poster.length, 0);
  const matare = [
    ["/belagg", "Belägg", Object.keys(belagg).length, "påståenden med ordagrant utdrag"],
    ["/belagg", "Källor", Object.keys(kallor).length, "original att öppna"],
    ["/rattelser", "Rättelser", rattade, "redovisade öppet"],
  ] as const;
  return <Ram>
    <div className="huvud"><div><p className="kicker">Så görs tidningen</p><h1>En utgivare. Ingen redaktion.</h1></div>
      <p className="under">Positronic görs med Publierai. Din bransch kan få en egen.</p></div>
    <div className="panel panel--tre">{matare.map(([href, namn, tal, under]) => <Link key={namn} className="cell" href={href}>
      <span className="lbl">{namn}</span><span className="dial"><b className="stortal">{tal}</b></span><small>{under}</small>
    </Link>)}</div>
    <p className="las"><a className="tangent tangent--or" href={DEMO}>Boka en demo</a></p>

    <section className="salj">
      <h2>Alla i din bransch publicerar. Vem litar de på?</h2>
      <p>Din kund hinner inte läsa allt och tror inte på det mesta. Den som rensar bruset åt dem, varje dag, blir den de vänder sig till. Och den de helst gör affärer med.</p>
      <p className="salj__slag">Platsen är ofta ledig. Ta den före din konkurrent.</p>
    </section>

    <section className="bred"><h2 className="del">Så går varje utgåva till</h2>
      <ol className="kedjesteg">{STEG.map(([r, t], i) => <li key={r}><span>{i + 1}</span><h3>{r}</h3><p>{t}</p></li>)}</ol></section>

    <section className="bred"><h2 className="del">Det här får du</h2>
      <ul className="far">{FAR.map(([r, t]) => <li key={r}><h3>{r}</h3><p>{t}</p></li>)}</ul></section>

    <section className="erbjudande">
      <p className="kicker">Publierai</p>
      <h2>Live 14 dagar efter ditt ja.</h2>
      <p>Du bidrar med namnet, ämnet och reglerna. Vi kopplar in resten. Piloten löper i 90 dagar och dras av i sin helhet om du fortsätter.</p>
      <p><a className="tangent tangent--or" href={DEMO}>Boka en demo</a> <a className="erbjudande__mer" href="https://publierai.com/sv">publierai.com</a></p>
    </section>

    <section className="bred"><h2 className="del">Öppet redovisat</h2>
      <p>Positronic ges ut av {sajt.ansvarig}, som också bygger Publierai. Texterna skrivs och kontrolleras med AI och kan innehålla fel. Bolags uppgifter om sig själva står som deras uppgifter. <Link href="/rattelser">Rättelserna</Link> ligger öppet.</p></section>
  </Ram>;
}
