"use client";

/** Ljus aluminium eller grafit. Valet sparas i webbläsaren. */
export function Ton() {
  return <button type="button" className="ton" aria-label="Byt mellan ljus och grafit" onClick={() => {
    const r = document.documentElement, ny = r.dataset.ton === "grafit" ? "ljus" : "grafit";
    r.dataset.ton = ny;
    try { localStorage.setItem("ton", ny); } catch { /* privat läge */ }
  }} />;
}
