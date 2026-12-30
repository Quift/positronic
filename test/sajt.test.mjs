import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { after, before, test } from "node:test";
import { bygg, kopia, kor, las, medTestdata, skriv } from "./prov.mjs";

let mal, html;
const sida = f => fs.readFileSync(path.join(mal, "out", f), "utf8").replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<!-- -->/g, "");
before(() => {
  mal = kopia();
  medTestdata(mal);
  kor(mal, "scripts/kontroll.mjs");
  bygg(mal);
  html = sida("artikel/prov-forlopp.html");
});
after(() => fs.rmSync(mal, { recursive: true, force: true }));

test("skärmen väljs efter typ, på artikeln och på förstasidan", () => {
  for (const s of [html, sida("index.html")]) {
    assert.match(s, /class="scope gang"/);
    assert.equal(s.match(/data-ahead="true"/g).length, 2);
    assert.match(s, /Part A: <\/span>Första steget/);
  }
  assert.match(sida("artikel/pjm-saknar-16313-mw.html"), /class="chs"/);
});

test("diagrammets skalstreck och enhet kommer ur innehållet", () => {
  assert.match(sida("artikel/pjm-saknar-16313-mw.html"), /dess eget krav, MW<\/figcaption>/);
  assert.match(sida("profil/pjm.html"), /till PJM:s krav, MW<\/figcaption>/);
  assert.match(html, /reservmarginal, procent<\/figcaption>/);
  assert.match(html, /class="figur__skala"[^>]*>(<span[^>]*>\d+<\/span>){6}<\/p>/);
  assert.match(html, /Källa: .*href="\/belagg#marginal".*href="\/belagg#marginal-forra"/);
  assert.match(html, /<b>Egen beräkning:<\/b>/);
});

test("fotot har alt-text, mått, bildtext och fotograf", () => {
  assert.match(html, /<img src="\/prov\.svg" alt="Testbild: en grå yta" width="1600" height="900"/);
  assert.match(html, /Testfall: bildtext\. Foto: Testfotograf<\/figcaption>/);
});

test("filtret visas bara när det finns både händelser och röster", () => {
  assert.doesNotMatch(html, /class="filter"/);
  assert.match(sida("artikel/pjm-saknar-16313-mw.html"), /class="filter"/);
});

test("kontrollen stoppar diagram och förlopp som skulle vilseleda", () => {
  const f = "content/artiklar/prov-forlopp.json", ratt = las(mal, f);
  const fel = (andra, vantat) => {
    const a = structuredClone(ratt);
    andra(a);
    skriv(mal, f, a);
    assert.throws(() => kor(mal, "scripts/kontroll.mjs"), e => vantat.test(e.stderr), String(vantat));
  };
  fel(a => { a.block[1].streck = [5, 10]; }, /skalstrecken/);
  fel(a => { a.block[1].tak = 10; a.block[1].streck = [0, 10]; }, /rymmer inte/);
  fel(a => { delete a.block[1].enhet; }, /saknar enhet/);
  fel(a => { a.block[1].kallor = []; }, /saknar källa/);
  fel(a => { a.instrument.nu = 4; }, /bakom sig och något framför sig/);
  fel(a => { delete a.instrument.steg[0].belagg; }, /har ett belägg/);
  fel(a => { a.instrument.steg.length = 2; }, /tre till fem steg/);
  fel(a => { delete a.block[2].fotograf; }, /fotograf/);
  skriv(mal, f, ratt);
});
