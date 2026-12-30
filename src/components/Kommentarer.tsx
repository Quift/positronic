"use client";
import { useEffect, useMemo, useRef, useState } from "react";

type CommentItem = {
  id: string;
  slug: string;
  parentId?: string;
  authorName: string;
  authorRole?: string;
  body: string;
  createdAt: string;
};

type ReaderInfo = {
  name: string;
  role: string | null;
  verified: boolean;
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("sv-SE", { dateStyle: "medium", timeStyle: "short" }).format(d);
}

/** Artikelkommentarer med 1-klicks e-postverifiering i Skopet-form. */
export function Kommentarer({ slug }: { slug: string }) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [reader, setReader] = useState<ReaderInfo | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [offline, setOffline] = useState(false);

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [replyTo, setReplyTo] = useState<CommentItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const startedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    startedAtRef.current = Date.now();
    const params = new URLSearchParams(window.location.search);
    if (params.get("kommentar") === "bekraftad") {
      setNotice({ kind: "ok", text: "Din kommentar är bekräftad och publicerad. Du hålls inloggad i 30 dagar." });
    }
    let cancelled = false;
    fetch(`/api/comments/${encodeURIComponent(slug)}`, { credentials: "same-origin" })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ comments: CommentItem[]; reader: ReaderInfo | null }>;
      })
      .then((data) => {
        if (cancelled) return;
        setComments(data.comments ?? []);
        setReader(data.reader ?? null);
        setLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setOffline(true);
        setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const { roots, repliesByParent } = useMemo(() => {
    const byId = new Set(comments.map((c) => c.id));
    const rootsList: CommentItem[] = [];
    const replyMap = new Map<string, CommentItem[]>();
    for (const c of comments) {
      if (c.parentId && byId.has(c.parentId)) {
        const list = replyMap.get(c.parentId) ?? [];
        list.push(c);
        replyMap.set(c.parentId, list);
      } else {
        rootsList.push(c);
      }
    }
    return { roots: rootsList, repliesByParent: replyMap };
  }, [comments]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/comments/${encodeURIComponent(slug)}`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: reader ? reader.name : name,
          role: reader ? (reader.role ?? "") : role,
          email: reader ? "" : email,
          body,
          parentId: replyTo?.id ?? "",
          website,
          startedAt: startedAtRef.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        status?: string;
        comment?: CommentItem;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setNotice({ kind: "err", text: data.error || "Kunde inte skicka kommentaren just nu." });
        return;
      }
      if (data.status === "published" && data.comment) {
        setComments((prev) => [...prev, data.comment!]);
        setBody("");
        setReplyTo(null);
        setNotice({ kind: "ok", text: "Kommentaren är publicerad." });
      } else {
        setBody("");
        setReplyTo(null);
        setNotice({
          kind: "ok",
          text: data.message || "Kolla din inkorg och klicka på bekräftelselänken för att publicera.",
        });
      }
    } catch {
      setNotice({ kind: "err", text: "Kommentarstjänsten är inte nåbar i den här förhandsvisningen." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="komm" id="kommentarer" aria-labelledby="komm-rubrik">
      <div className="komm__head">
        <div>
          <h2 id="komm-rubrik">Samtalet</h2>
          <p className="komm__intro">
            Kommentera artikeln, dela egna erfarenheter eller peka på fler källor. Första kommentaren bekräftas med ett klick i inkorgen — inget lösenord krävs.
          </p>
        </div>
        <p className="komm__antal">{loaded && !offline ? `${comments.length} ${comments.length === 1 ? "kommentar" : "kommentarer"}` : ""}</p>
      </div>

      {notice && (
        <p className={`komm__msg ${notice.kind === "err" ? "komm__msg--err" : "komm__msg--ok"}`} role="status">
          {notice.text}
        </p>
      )}

      {offline ? (
        <p className="komm__tom">Kommentarer aktiveras automatiskt på den publicerade sajten (positronic.se).</p>
      ) : (
        <>
          {loaded && roots.length === 0 && (
            <p className="komm__tom">Inga kommentarer ännu. Skriv första inlägget nedan.</p>
          )}
          {roots.length > 0 && (
            <ol className="komm__lista">
              {roots.map((c) => {
                const replies = repliesByParent.get(c.id) ?? [];
                return (
                  <li key={c.id} className="komm__post">
                    <div className="komm__meta">
                      <b>{c.authorName}</b>
                      {c.authorRole && <span className="komm__roll">{c.authorRole}</span>}
                      <time dateTime={c.createdAt}>{formatTime(c.createdAt)}</time>
                    </div>
                    <p className="komm__text">{c.body}</p>
                    <button
                      type="button"
                      className="komm__svara"
                      onClick={() => setReplyTo(c)}
                    >
                      Svara
                    </button>
                    {replies.length > 0 && (
                      <ol className="komm__svar">
                        {replies.map((r) => (
                          <li key={r.id}>
                            <div className="komm__meta">
                              <b>{r.authorName}</b>
                              {r.authorRole && <span className="komm__roll">{r.authorRole}</span>}
                              <time dateTime={r.createdAt}>{formatTime(r.createdAt)}</time>
                            </div>
                            <p className="komm__text">{r.body}</p>
                          </li>
                        ))}
                      </ol>
                    )}
                  </li>
                );
              })}
            </ol>
          )}

          <form className="komm__form" onSubmit={onSubmit}>
            {replyTo && (
              <p className="komm__svarar">
                Svarar på <b>{replyTo.authorName}</b>{" "}
                <button type="button" onClick={() => setReplyTo(null)}>Avbryt svar</button>
              </p>
            )}
            {reader ? (
              <p className="komm__inloggad">
                Verifierad läsare: <b>{reader.name}</b>
                {reader.role ? ` (${reader.role})` : ""} — publiceras direkt.
              </p>
            ) : (
              <div className="komm__falt">
                <label>
                  <span>Namn</span>
                  <input type="text" required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                </label>
                <label>
                  <span>Roll eller bolag (valfritt)</span>
                  <input type="text" maxLength={80} placeholder="t.ex. Marknadschef, Bolag AB" value={role} onChange={(e) => setRole(e.target.value)} autoComplete="organization-title" />
                </label>
                <label className="komm__epost">
                  <span>E-post (visas aldrig offentligt)</span>
                  <input type="email" required maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                </label>
              </div>
            )}
            <label className="komm__honung" aria-hidden="true">
              <span>Webbplats</span>
              <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
            <label className="komm__area">
              <span>Kommentar</span>
              <textarea required minLength={3} maxLength={2000} rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Vad fungerar i praktiken, vad saknas, eller vilken källa bör vi granska?" />
            </label>
            <div className="komm__actions">
              <button type="submit" className="btn" disabled={busy}>
                {busy ? "Skickar…" : reader ? "Publicera kommentar" : "Skicka & bekräfta via e-post"}
              </button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}
