// Bygger en tillfällig kopia av sajten med testdata. Testdatan publiceras aldrig: den läggs bara i kopian.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const rot = path.resolve(import.meta.dirname, "..");
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#8FA0A7"/><circle cx="800" cy="450" r="260" fill="#3B474D"/></svg>';

export function kopia() {
  const mal = fs.mkdtempSync(path.join(os.tmpdir(), "positronic-prov-"));
  for (const n of ["src", "content", "public", "scripts", "node_modules", "package.json", "tsconfig.json", "next.config.ts"])
    fs.cpSync(path.join(rot, n), path.join(mal, n), { recursive: true, verbatimSymlinks: true });
  return mal;
}
export const las = (mal, f) => JSON.parse(fs.readFileSync(path.join(mal, f), "utf8"));
export const skriv = (mal, f, data) => fs.writeFileSync(path.join(mal, f), JSON.stringify(data, null, 2));

export function medTestdata(mal) {
  const a = las(rot, "test/prov.json");
  skriv(mal, `content/artiklar/${a.slug}.json`, a);
  skriv(mal, "content/dagar/2099-01-01.json", { datum: "2099-01-01", huvud: a.slug, nytt: [a.slug], uppdaterat: [], signaler: [] });
  fs.writeFileSync(path.join(mal, "public/prov.svg"), SVG);
  return a;
}
export const kor = (mal, ...arg) => execFileSync(process.execPath, arg, { cwd: mal, encoding: "utf8", stdio: "pipe" });
export const bygg = mal => kor(mal, "node_modules/next/dist/bin/next", "build");

// `node test/prov.mjs` bygger kopian och skriver ut var den ligger, för att titta på delarna i en webbläsare.
if (process.argv[1] === import.meta.filename) {
  const mal = kopia();
  medTestdata(mal);
  kor(mal, "scripts/kontroll.mjs");
  bygg(mal);
  console.log(path.join(mal, "out"));
}
