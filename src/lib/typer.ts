export type LinsId =
  | "llm_model"
  | "image_model"
  | "video_model"
  | "voice_model"
  | "music_model"
  | "agent_harness"
  | "ai_app"
  | "ai_lab"
  | "ai_hardware"
  | "robotics_system"
  | "datacenter_project"
  | "ai_technique"
  | "ai_regulation"
  | "person_dossier";

export interface Kalla { utgivare: string; titel: string; url: string; datum: string | null; slag: "primar" | "myndighet" | "press" | "analys" }
export interface Belagg { kalla: string; vem: string; text: string; original: string; kontrollerad: string }
export interface Led { id: string; namn: string; fraga: string; text: string }
export interface Punkt { varde: number; etikett: string; belagg: string }
export interface Trappa { typ: "trappa"; titel: string; enhet: string; tak: number; fran: Punkt; till: Punkt; ingress: string; delar: { varde: number; namn: string; belagg: string; text: string }[]; not: string }
export interface Serie { typ: "serie"; titel: string; enhet?: string; tak: number; serier: Punkt[]; not: string }
export interface MatrisCell { text: string; belagg?: string; fokus?: boolean }
export interface Matris { typ: "matris"; titel: string; ingress?: string; kolumner: string[]; rader: { namn: string; profil?: string; varden: MatrisCell[] }[]; not: string }
export interface Flode { typ: "flode"; titel: string; ingress?: string; steg: { nr?: string; namn: string; text: string; varde?: string; belagg?: string }[]; not: string }
/** Apparatens mätare. Kalendern visar när, lampan om något är bekräftat, visaren var något ligger (null = okänt). */
export type Matare =
  | { slag: "kalender"; dagar: number[]; markerade: number[] }
  | { slag: "lampa"; pa: boolean }
  | { slag: "visare"; lage: number | null; min: string; max: string };
export interface Panel { typ: "panel"; titel: string; rutor: { namn: string; matare: Matare; varde: string; under?: string; belagg: string }[]; not?: string }
export type Instrument = Trappa | Serie | Matris | Flode | Panel;
export type Block =
  | { typ: "text"; text: string }
  | { typ: "rubrik"; text: string }
  | { typ: "del"; namn: string; text: string }
  | { typ: "varning"; rubrik: string; text: string }
  | { typ: "bild"; src: string; alt: string; text: string; kalla: string; belagg?: string };
export interface Provning {
  pastaende: string; slag: "matning" | "bedomning"; utfall: "stammer" | "stammer-inte" | "delvis" | "oavgjort"; skiljer: boolean;
  domar: { skola: number; dom: "for" | "emot" | "delvis" | "obestamd" }[];
  punkter?: { etikett: string; varde: number; enhet: string; belagg: string }[]; berakning?: string; bedomning?: string; forbehall?: string;
}
/** Skrivs av morgonrutinen ur kunskapsgrafen. Utfall, domar och tal är uträknade och ändras aldrig för hand. */
export interface Forklaringar {
  fraga: string; skolor: { namn: string; mekanism: string; roster: { vem: string; hallning: "haller" | "bestrider"; text: string; belagg?: string }[] }[];
  provningar: Provning[]; slutsats: string;
}
export interface Teknik { titel: string; steg: { namn: string; text: string }[]; avvagning: string; begransning: string }
export type Post = { slag: "rost"; datum: string; belagg: string } | { slag: "handelse"; datum: string; rubrik: string; text: string };
export interface Artikel {
  slug: string; led: string; profiler: string[]; etikett: string; rubrik: string; ingress: string; kort: string; publicerad: string; uppdaterad: string;
  instrument?: Instrument; block: Block[]; teknik?: Teknik; forklaringar?: Forklaringar; forlopp?: { rubrik: string; poster: Post[] }; fragor: string[]; tillkomst: string; historik: { datum: string; text: string }[];
}
export interface Profil {
  id: string; led: string; lins?: LinsId; namn: string; kort: string; roll: string; ingress: string; instrument?: Serie; lage: { namn: string; varde: string; not?: string; belagg: string }[];
  avsnitt: { rubrik: string; text: string }[]; harnast: { nar: string; text: string }[]; andringar: { datum: string; text: string; artikel?: string }[];
}
export interface Signal { led: string; utgivare: string; datum: string; titel: string; url: string }
export interface Dag { datum: string; huvud: string; nytt: string[]; uppdaterat: string[]; signaler: Signal[] }
export interface Rattelse { datum: string; artikel: string; skede: string; poster: { fel: string; ratt: string }[] }
export type BelaggMedKalla = Belagg & { id: string; k: Kalla };
