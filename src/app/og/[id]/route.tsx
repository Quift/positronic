import { ImageResponse } from "next/og";
import { artiklar, ledet, profiler, sajt } from "@/lib/innehall";
import { linsMeta } from "@/lib/linser";

export const dynamic = "force-static";

interface CardSpec { kicker: string; title: string; subtitle: string; metric?: string; metricLabel?: string }

function cards(): Map<string, CardSpec> {
  const map = new Map<string, CardSpec>();
  map.set("default.png", {
    kicker: "POSITRONIC · AI & TEKNIK",
    title: sajt.namn,
    subtitle: sajt.beskrivning,
  });
  for (const a of artiklar) {
    const inst = a.instrument;
    const metric = inst?.typ === "trappa" ? `${inst.till.varde.toLocaleString("sv-SE")} ${inst.enhet}` : undefined;
    const metricLabel = inst?.typ === "trappa" ? inst.till.etikett : undefined;
    map.set(`artikel-${a.slug}.png`, {
      kicker: `${ledet(a.led)?.namn ?? a.led} · ${a.publicerad}`.toUpperCase(),
      title: a.rubrik,
      subtitle: a.kort,
      metric,
      metricLabel,
    });
  }
  for (const p of profiler) {
    const m = linsMeta(p.lins);
    const first = p.lage[0];
    map.set(`profil-${p.id}.png`, {
      kicker: `PROFIL · ${(m?.namn ?? p.led).toUpperCase()}`,
      title: p.namn,
      subtitle: p.roll,
      metric: first?.varde,
      metricLabel: first?.namn,
    });
  }
  return map;
}

export function generateStaticParams() {
  return [...cards().keys()].map(id => ({ id }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = cards().get(id) ?? cards().get("default.png")!;
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#E7E5E0",
          color: "#171614",
          padding: "56px 68px",
          borderTop: "10px solid #E85A0C",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: "24px", letterSpacing: "0.12em", color: "#A93F04", fontWeight: 700 }}>{c.kicker}</div>
          <div style={{ fontSize: "26px", fontWeight: 800, letterSpacing: "-0.04em", color: "#171614" }}>Positronic</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "1040px" }}>
          <div style={{ fontSize: c.title.length > 56 ? "50px" : "60px", fontWeight: 800, lineHeight: 1.06, letterSpacing: "-0.035em", color: "#171614" }}>
            {c.title}
          </div>
          <div style={{ fontSize: "26px", lineHeight: 1.38, color: "#5E5B55" }}>{c.subtitle}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: "1px solid #C9C6BE", paddingTop: "22px" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {c.metric ? (
              <div style={{ display: "flex", alignItems: "baseline", gap: "16px" }}>
                <span style={{ fontSize: "42px", fontWeight: 700, color: "#A93F04" }}>{c.metric}</span>
                {c.metricLabel && <span style={{ fontSize: "22px", color: "#5E5B55" }}>{c.metricLabel}</span>}
              </div>
            ) : (
              <span style={{ fontSize: "22px", color: "#5E5B55" }}>Varje påstående belagt med ordagrant originalutdrag</span>
            )}
          </div>
          <div style={{ fontSize: "22px", color: "#5E5B55", fontWeight: 600 }}>positronic.se</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
