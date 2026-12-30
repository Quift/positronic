/** Hårda mellanslag i tal och före enheter, så att "16 313 MW" aldrig bryts. */
export const hart = (s: string) => s
  .replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0")
  .replace(/(\d) (?=(MW|GW|procent|dollar|miljarder|miljoner|%|\$))/g, "$1\u00a0");
export const tal = (n: number) => hart(n.toLocaleString("sv-SE").replace(/\s/g, " "));
/** Tal med decimaler, som de står i källan. */
export const talfint = (n: number) => hart(n.toLocaleString("sv-SE", { maximumFractionDigits: 6 }).replace(/\s/g, " "));
export const datum = (iso: string, vecko = false) => new Intl.DateTimeFormat("sv-SE", { ...(vecko && { weekday: "long" }), day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));
/** Källans datum. Null betyder att källan själv inte anger något. */
export const kalldatum = (iso: string | null) => (iso ? datum(iso) : "odaterad");
/** Avslutar med punkt, men inte två efter "Inc." och "m.fl.". */
export const punkt = (s: string) => (s.endsWith(".") ? s : s + ".");
export const stor = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const ren = (s: string) => s.replace(/\[\[([^\]|]+)\|[^\]]+\]\]/g, "$1");
