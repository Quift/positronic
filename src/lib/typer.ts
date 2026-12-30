export interface Kalla { utgivare: string; titel: string; url: string; datum: string | null; slag: "primar" | "myndighet" | "press" | "analys" }
export interface Belagg { kalla: string; vem: string; text: string; original: string; kontrollerad: string }
export interface Led { id: string; namn: string; fraga: string; text: string }
export interface Punkt { varde: number; etikett: string; belagg: string }
export interface Trappa { typ: "trappa"; titel: string; enhet: string; tak: number; fran: Punkt; till: Punkt; ingress: string; delar: { varde: number; namn: string; belagg: string; text: string }[]; not: string }
export interface Serie { typ: "serie"; titel: string; tak: number; serier: Punkt[]; not: string }
export type Block = { typ: "text"; text: string } | { typ: "rubrik"; text: string } | { typ: "del"; namn: string; text: string } | { typ: "varning"; rubrik: string; text: string };
export type Post = { slag: "rost"; datum: string; belagg: string } | { slag: "handelse"; datum: string; rubrik: string; text: string };
export interface Artikel {
  slug: string; led: string; profiler: string[]; etikett: string; rubrik: string; ingress: string; kort: string; publicerad: string; uppdaterad: string;
  instrument?: Trappa; block: Block[]; forlopp?: { rubrik: string; poster: Post[] }; fragor: string[]; tillkomst: string; historik: { datum: string; text: string }[];
}
export interface Profil {
  id: string; led: string; namn: string; kort: string; roll: string; ingress: string; instrument?: Serie; lage: { namn: string; varde: string; not?: string; belagg: string }[];
  avsnitt: { rubrik: string; text: string }[]; harnast: { nar: string; text: string }[]; andringar: { datum: string; text: string; artikel?: string }[];
}
export interface Signal { led: string; utgivare: string; datum: string; titel: string; url: string }
export interface Dag { datum: string; huvud: string; nytt: string[]; uppdaterat: string[]; signaler: Signal[] }
export interface Rattelse { datum: string; artikel: string; skede: string; poster: { fel: string; ratt: string }[] }
export type BelaggMedKalla = Belagg & { id: string; k: Kalla };
