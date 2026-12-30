"use client";
import { useEffect, useState } from "react";

/** E-postprenumeration på morgonbrevet, placerad ovanför sidfoten. */
export function Nyhetsbrev() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("prenumeration") === "bekraftad") {
      setNotice({ kind: "ok", text: "Din prenumeration på Positronics morgonbrev är nu bekräftad." });
    }
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setNotice({ kind: "err", text: data.error || "Kunde inte spara prenumerationen just nu." });
        return;
      }
      setEmail("");
      setNotice({ kind: "ok", text: data.message || "Kolla din inkorg för att bekräfta prenumerationen." });
    } catch {
      setNotice({ kind: "err", text: "Prenumerationstjänsten aktiveras på positronic.se." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="brev" id="morgonbrevet" aria-labelledby="brev-rubrik">
      <div className="brev__text">
        <p className="brev__tag">Morgonbrevet</p>
        <h2 id="brev-rubrik">Dagens viktigaste i AI — utan säljsnack</h2>
        <p>En kort morgonuppdatering när något faktiskt har hänt i praktiken, marknaden, vetenskapen eller makten bakom tekniken. Enkel avregistrering med ett klick.</p>
      </div>
      <form className="brev__form" onSubmit={onSubmit}>
        <label className="komm__honung" aria-hidden="true">
          <span>Webbplats</span>
          <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
        <label className="brev__input">
          <span className="hopp">E-postadress</span>
          <input
            type="email"
            required
            maxLength={200}
            placeholder="namn@bolag.se"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Skickar…" : "Prenumerera"}
        </button>
        {notice && (
          <p className={`komm__msg ${notice.kind === "err" ? "komm__msg--err" : "komm__msg--ok"}`} role="status">
            {notice.text}
          </p>
        )}
      </form>
    </section>
  );
}
