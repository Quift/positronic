export interface Kalla { utgivare: string; titel: string; url: string; datum: string | null; slag: "primar" | "myndighet" | "press" | "analys" }
export interface Belagg { kalla: string; vem: string; text: string; original: string; kontrollerad: string }
export interface Led { id: string; namn: string; fraga: string; text: string }
export interface Punkt { varde: number; etikett: string; belagg: string }
/** Varje diagram anger sin enhet och sina skalstreck. Skalan börjar på noll. */
export interface Matskala { enhet: string; tak: number; streck: number[] }
export interface Trappa extends Matskala { typ: "trappa"; titel: string; fran: Punkt; till: Punkt; ingress: string; delar: { varde: number; namn: string; belagg: string; text: string }[]; not: string }
export interface Serie extends Matskala { typ: "serie"; titel: string; serier: Punkt[]; not: string }
/** Ett ärende utan jämförbara tal som rör sig mellan två parter. `lage` är nuläget i ord, `nu` det senaste steget som har hänt. */
export interface Forloppet {
  typ: "forlopp"; titel: string; lage: string; parter: [string, string]; nu: number; ingress: string; not?: string;
  steg: { part: 0 | 1; namn: string; datum: string; text: string; belagg?: string }[];
}
/** Ett diagram i löptexten. `egen` är vår egen beräkning och märks som sådan. */
export interface Diagram extends Matskala {
  titel: string; mal?: { varde: number; etikett: string }; rader: { namn: string; varde: number; visat: string; framhavd?: boolean }[]; kallor: { belagg: string }[]; egen?: string;
}
export interface Foto { src: string; alt: string; bredd: number; hojd: number; text: string; fotograf: string }
export type Block = ({ typ: "figur" } & Diagram) | ({ typ: "bild" } & Foto) | { typ: "text"; text: string } | { typ: "rubrik"; text: string } | { typ: "del"; namn: string; text: string } | { typ: "varning"; rubrik: string; text: string };
export type Post = { slag: "rost"; datum: string; belagg: string } | { slag: "handelse"; datum: string; rubrik: string; text: string };
export interface Artikel {
  slug: string; led: string; profiler: string[]; etikett: string; rubrik: string; ingress: string; kort: string; publicerad: string; uppdaterad: string;
  instrument?: Trappa | Forloppet; block: Block[]; forlopp?: { rubrik: string; poster: Post[] }; fragor: string[]; tillkomst: string; historik: { datum: string; text: string }[];
}
export interface Profil {
  id: string; led: string; namn: string; kort: string; roll: string; ingress: string; instrument?: Serie; lage: { namn: string; varde: string; not?: string; belagg: string }[];
  avsnitt: { rubrik: string; text: string }[]; harnast: { nar: string; text: string }[]; andringar: { datum: string; text: string; artikel?: string }[];
}
export interface Signal { led: string; utgivare: string; datum: string; titel: string; url: string }
export interface Dag { datum: string; huvud: string; nytt: string[]; uppdaterat: string[]; signaler: Signal[] }
export interface Rattelse { datum: string; artikel: string; skede: string; poster: { fel: string; ratt: string }[] }
export type BelaggMedKalla = Belagg & { id: string; k: Kalla };
