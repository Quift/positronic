import { artiklar, belaggI, profiler, sajt } from "@/lib/innehall";
import { linsMeta } from "@/lib/linser";
import { ren } from "@/lib/text";

export const dynamic = "force-static";

export function GET() {
  const lines: string[] = [
    `# ${sajt.namn} — Fullständig utgåva för AI-system`,
    "",
    `> ${sajt.beskrivning}`,
    `> Källa: ${sajt.url} · Ansvarig: ${sajt.ansvarig}`,
    "",
  ];

  for (const a of artiklar) {
    lines.push(`## Artikel: ${a.rubrik}`);
    lines.push(`- URL: ${sajt.url}/artikel/${a.slug}`);
    lines.push(`- Avdelning: ${a.led} · Publicerad: ${a.publicerad} · Uppdaterad: ${a.uppdaterad}`);
    lines.push("");
    lines.push(a.ingress);
    lines.push("");
    for (const b of a.block) {
      if (b.typ === "rubrik") lines.push(`### ${b.text}`, "");
      else if (b.typ === "varning") lines.push(`> **${b.rubrik}:** ${ren(b.text)}`, "");
      else if (b.typ === "del") lines.push(`**${b.namn}** — ${ren(b.text)}`, "");
      else if (b.typ === "bild") lines.push(`[Bild: ${b.alt} — ${b.text}]`, "");
      else lines.push(ren(b.text), "");
    }
    const proofs = belaggI(a);
    if (proofs.length) {
      lines.push("### Verifierade belägg");
      for (const p of proofs) {
        lines.push(`- **${p.vem}** (${p.k.utgivare}, ${p.k.datum ?? "odaterad"}): ${p.text} — Original: "${p.original}" (${p.k.url})`);
      }
      lines.push("");
    }
  }

  for (const p of profiler) {
    const m = linsMeta(p.lins);
    lines.push(`## Profil: ${p.namn}${m ? ` (${m.namn})` : ""}`);
    lines.push(`- URL: ${sajt.url}/profil/${p.id}`);
    lines.push(`- Roll: ${p.roll}`);
    lines.push("");
    lines.push(p.ingress);
    lines.push("");
    for (const l of p.lage) lines.push(`- ${l.namn}: ${l.varde}${l.not ? ` (${l.not})` : ""}`);
    lines.push("");
    for (const s of p.avsnitt) lines.push(`### ${s.rubrik}`, ren(s.text), "");
  }

  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
