import type { LinsId } from "./typer";

export interface LinsMeta { id: LinsId; namn: string; plural: string; led: string; beskrivning: string }

/** Kanonisk katalog för Positronics 13 profillinser — speglar `editorial.profile_lenses` i Publierai. */
export const LINSER: readonly LinsMeta[] = [
  { id: "llm_model", namn: "Språkmodell", plural: "Språkmodeller", led: "vetenskap", beskrivning: "API-pris, kontextfönster, öppenhet och lokal VRAM för språk- och resonemangsmodeller." },
  { id: "image_model", namn: "Bildmodell", plural: "Bildmodeller", led: "praktik", beskrivning: "Pris per bild, licens och lokal körbarhet för bild- och designmodeller." },
  { id: "video_model", namn: "Videomodell", plural: "Videomodeller", led: "praktik", beskrivning: "Pris per sekund, maxlängd och ljudstöd för videomodeller." },
  { id: "voice_model", namn: "Röstmodell", plural: "Röstmodeller", led: "praktik", beskrivning: "Latens, pris och svenskt stöd för TTS, STT och realtidsröst." },
  { id: "music_model", namn: "Musikmodell", plural: "Musikmodeller", led: "praktik", beskrivning: "Prismodell, spårlängd, stems och rättigheter för musikgenerering." },
  { id: "agent_harness", namn: "Agentramverk", plural: "Agentramverk", led: "praktik", beskrivning: "Pris, modellstöd, körläge och MCP-stöd för kodagenter och agentramverk." },
  { id: "ai_app", namn: "AI-produkt", plural: "AI-produkter & projekt", led: "marknad", beskrivning: "Tillämpade AI-verktyg och granskande projekt med verifierat utfall." },
  { id: "ai_lab", namn: "AI-labb", plural: "AI-labb & bolag", led: "marknad", beskrivning: "Flaggskepp, affärsmodell och EU-datapolicy för ledande AI-bolag." },
  { id: "ai_hardware", namn: "AI-hårdvara", plural: "Chip & hårdvara", led: "infrastruktur", beskrivning: "Minne, bandbredd, TDP och processnod för AI-chip, chipfabriker och lokala arbetsstationer." },
  { id: "robotics_system", namn: "Robotik & fysisk AI", plural: "Robotar & fysisk AI", led: "infrastruktur", beskrivning: "Nyttolast, drifttid, pris och produktionsläge för humanoider och autonoma robotsystem." },
  { id: "datacenter_project", namn: "Datacenter & nät", plural: "Datacenter & infrastruktur", led: "infrastruktur", beskrivning: "Effekt, plats, operatör och tidsplan för markbaserade och orbitala datacenter- och energiprojekt." },
  { id: "ai_technique", namn: "Teknik & metod", plural: "Tekniker & arkitekturer", led: "vetenskap", beskrivning: "Mekanism, uppmätt vinst och mognadsgrad för nya AI-metoder och kodspråk." },
  { id: "ai_regulation", namn: "Lag & regelverk", plural: "Lagar & regelverk", led: "makt", beskrivning: "Jurisdiktion, ikraftträdande och påföljder för EU AI Act, GDPR och exportregler." },
  { id: "person_dossier", namn: "Nyckelperson", plural: "Nyckelpersoner", led: "makt", beskrivning: "Beslutsfattare, forskare och granskare som formar AI-utvecklingen." },
];

export const linsMeta = (id?: string): LinsMeta | undefined => LINSER.find(l => l.id === id);
