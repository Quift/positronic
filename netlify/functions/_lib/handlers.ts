import { randomUUID } from "node:crypto";
import {
  buildSessionCookie,
  normalizeEmail,
  randomToken,
  sha256,
  signReaderSession,
  timingSafeEqualStr,
  verifyReaderSession,
} from "./crypto.ts";
import { buildCommentConfirmMail, buildSubscribeConfirmMail, escapeHtml } from "./mail.ts";
import type {
  CommentRecord,
  CommunityDeps,
  PublicComment,
  SubscriberRecord,
  TokenRecord,
} from "./types.ts";

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,119}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_POSTS = 6;
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

function json(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function htmlPage(title: string, heading: string, body: string, siteUrl: string, status = 200): Response {
  const safeSite = escapeHtml(siteUrl);
  return new Response(
    `<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)} — Positronic</title></head>
<body style="margin:0;background:#EFF2F2;color:#0A0F13;font-family:system-ui,-apple-system,sans-serif;line-height:1.6">
<main style="max-width:540px;margin:64px auto;padding:32px;background:#fff;border:1px solid rgba(10,15,19,.12);border-top:4px solid #F2801F">
<p style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#4B555D;margin:0 0 12px">Positronic</p>
<h1 style="font-size:24px;margin:0 0 12px">${escapeHtml(heading)}</h1>
<p style="margin:0 0 24px;color:#303A42">${escapeHtml(body)}</p>
<a href="${safeSite}" style="color:#1B5FC6;font-weight:600;text-decoration:none">Tillbaka till Positronic →</a>
</main></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );
}

function toPublicComment(record: CommentRecord): PublicComment {
  return {
    id: record.id,
    slug: record.slug,
    ...(record.parentId ? { parentId: record.parentId } : {}),
    authorName: record.authorName,
    ...(record.authorRole ? { authorRole: record.authorRole } : {}),
    body: record.body,
    createdAt: record.createdAt,
  };
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/\r\n/g, "\n").trim().slice(0, maxLen);
}

function getClientKey(req: Request, emailHash: string): string {
  const ip =
    req.headers.get("x-nf-client-connection-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  return sha256(`${ip}:${emailHash}`);
}

async function checkRateLimit(deps: CommunityDeps, bucketKey: string, nowMs: number): Promise<boolean> {
  const key = `ratelimit/${bucketKey}`;
  const existing = (await deps.store.getJson<{ ts: number[] }>(key)) ?? { ts: [] };
  const recent = existing.ts.filter((t) => nowMs - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_POSTS) return false;
  recent.push(nowMs);
  await deps.store.setJson(key, { ts: recent });
  return true;
}

function isAuthorizedAdmin(req: Request, adminToken: string): boolean {
  if (!adminToken) return false;
  const auth = req.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return false;
  return timingSafeEqualStr(auth.slice(7).trim(), adminToken);
}

export async function handleGetComments(
  req: Request,
  slug: string,
  deps: CommunityDeps,
): Promise<Response> {
  if (!SLUG_RE.test(slug)) return json({ error: "Ogiltig artikeladress." }, 400);
  const nowMs = (deps.now?.() ?? new Date()).getTime();
  const session = verifyReaderSession(req.headers.get("cookie"), deps.secret, nowMs);
  const keys = await deps.store.listKeys(`comments/${slug}/`);
  const records = await Promise.all(keys.map((k) => deps.store.getJson<CommentRecord>(k)));
  const comments = records
    .filter((r): r is CommentRecord => r !== null && r.status === "published")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map(toPublicComment);

  return json({
    slug,
    comments,
    reader: session ? { name: session.name, role: session.role ?? null, verified: true } : null,
  });
}

export async function handlePostComment(
  req: Request,
  slug: string,
  deps: CommunityDeps,
): Promise<Response> {
  if (!SLUG_RE.test(slug)) return json({ error: "Ogiltig artikeladress." }, 400);
  const now = deps.now?.() ?? new Date();
  const nowMs = now.getTime();
  let payload: Record<string, unknown>;
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Ogiltigt JSON-format." }, 400);
  }

  // Silent honeypot drop for bots
  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return json({ status: "ignored" }, 200);
  }

  const session = verifyReaderSession(req.headers.get("cookie"), deps.secret, nowMs);
  const startedAt = typeof payload.startedAt === "number" ? payload.startedAt : 0;
  if (!session && startedAt > 0 && nowMs - startedAt < 1500) {
    return json({ error: "Kommentaren skickades för snabbt. Försök igen." }, 429);
  }

  const body = cleanText(payload.body, 2000);
  const parentId = cleanText(payload.parentId, 64) || undefined;
  if (body.length < 3) return json({ error: "Skriv minst 3 tecken i kommentaren." }, 400);

  let authorName = cleanText(payload.name, 80);
  let authorRole = cleanText(payload.role, 80) || undefined;
  const rawEmail = cleanText(payload.email, 200);

  let emailHash: string;
  let verifiedDirectly = false;

  if (session && (!rawEmail || sha256(normalizeEmail(rawEmail)) === session.emailHash)) {
    emailHash = session.emailHash;
    authorName = authorName || session.name;
    authorRole = authorRole ?? session.role;
    verifiedDirectly = true;
  } else {
    const normalized = normalizeEmail(rawEmail);
    if (!EMAIL_RE.test(normalized)) {
      return json({ error: "Ange en giltig e-postadress för att verifiera kommentaren." }, 400);
    }
    if (authorName.length < 2) {
      return json({ error: "Ange ditt namn (minst 2 tecken)." }, 400);
    }
    emailHash = sha256(normalized);
  }

  if (authorName.length < 2) {
    return json({ error: "Ange ditt namn (minst 2 tecken)." }, 400);
  }

  const allowed = await checkRateLimit(deps, `c-${getClientKey(req, emailHash)}`, nowMs);
  if (!allowed) {
    return json({ error: "För många kommentarer på kort tid. Vänta några minuter." }, 429);
  }

  const id = randomUUID().slice(0, 12);
  const iso = now.toISOString();
  const key = `comments/${slug}/${iso}-${id}`;

  if (verifiedDirectly) {
    const record: CommentRecord = {
      id,
      key,
      slug,
      ...(parentId ? { parentId } : {}),
      authorName,
      ...(authorRole ? { authorRole } : {}),
      emailHash,
      body,
      status: "published",
      createdAt: iso,
      verifiedAt: iso,
    };
    await deps.store.setJson(key, record);
    return json({ status: "published", comment: toPublicComment(record) }, 201);
  }

  const status = deps.mailer ? "pending_email" : "pending_moderation";
  const record: CommentRecord = {
    id,
    key,
    slug,
    ...(parentId ? { parentId } : {}),
    authorName,
    ...(authorRole ? { authorRole } : {}),
    emailHash,
    body,
    status,
    createdAt: iso,
  };
  await deps.store.setJson(key, record);

  if (deps.mailer) {
    const token = randomToken();
    const tokenRecord: TokenRecord = {
      type: "comment",
      slug,
      commentKey: key,
      authorName,
      ...(authorRole ? { authorRole } : {}),
      emailHash,
      expiresAt: new Date(nowMs + TOKEN_TTL_MS).toISOString(),
    };
    await deps.store.setJson(`tokens/${sha256(token)}`, tokenRecord);
    const verifyUrl = `${deps.siteUrl}/api/verify?token=${encodeURIComponent(token)}`;
    await deps.mailer.send(
      buildCommentConfirmMail({
        to: normalizeEmail(rawEmail),
        authorName,
        slug,
        verifyUrl,
      }),
    );
    return json(
      {
        status: "pending_email",
        message: "Kolla din inkorg och klicka på bekräftelselänken för att publicera kommentaren.",
      },
      202,
    );
  }

  return json(
    {
      status: "pending_moderation",
      message: "Kommentaren är mottagen och väntar på redaktionell godkännande.",
    },
    202,
  );
}

export async function handleSubscribe(req: Request, deps: CommunityDeps): Promise<Response> {
  const now = deps.now?.() ?? new Date();
  const nowMs = now.getTime();
  let payload: Record<string, unknown>;
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Ogiltigt JSON-format." }, 400);
  }

  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return json({ status: "ignored" }, 200);
  }

  const normalized = normalizeEmail(cleanText(payload.email, 200));
  const name = cleanText(payload.name, 80) || undefined;
  if (!EMAIL_RE.test(normalized)) {
    return json({ error: "Ange en giltig e-postadress." }, 400);
  }

  const emailHash = sha256(normalized);
  const allowed = await checkRateLimit(deps, `s-${getClientKey(req, emailHash)}`, nowMs);
  if (!allowed) {
    return json({ error: "För många försök på kort tid. Vänta några minuter." }, 429);
  }

  const subKey = `subscribers/${emailHash}`;
  const existing = await deps.store.getJson<SubscriberRecord>(subKey);
  if (existing?.status === "confirmed") {
    return json({
      status: "confirmed",
      message: "Du prenumererar redan på Positronics morgonbrev.",
    });
  }

  const unsubToken = randomToken();
  const unsubHash = sha256(unsubToken);
  await deps.store.setJson(`unsub/${unsubHash}`, { emailHash });

  const record: SubscriberRecord = {
    email: normalized,
    emailHash,
    ...(name ? { name } : {}),
    status: deps.mailer ? "pending" : "pending_no_mailer",
    createdAt: existing?.createdAt ?? now.toISOString(),
    unsubscribeTokenHash: unsubHash,
  };
  await deps.store.setJson(subKey, record);

  if (deps.mailer) {
    const token = randomToken();
    const tokenRecord: TokenRecord = {
      type: "subscribe",
      emailHash,
      ...(name ? { authorName: name } : {}),
      expiresAt: new Date(nowMs + TOKEN_TTL_MS).toISOString(),
    };
    await deps.store.setJson(`tokens/${sha256(token)}`, tokenRecord);
    const verifyUrl = `${deps.siteUrl}/api/verify?token=${encodeURIComponent(token)}`;
    const unsubscribeUrl = `${deps.siteUrl}/api/unsubscribe?token=${encodeURIComponent(unsubToken)}`;
    await deps.mailer.send(
      buildSubscribeConfirmMail({
        to: normalized,
        name,
        verifyUrl,
        unsubscribeUrl,
      }),
    );
    return json(
      {
        status: "pending_email",
        message: "Kolla din inkorg och klicka på länken för att bekräfta prenumerationen.",
      },
      202,
    );
  }

  return json(
    {
      status: "pending_no_mailer",
      message: "Din adress är sparad och aktiveras så snart e-postutskicken startar.",
    },
    202,
  );
}

export async function handleVerify(req: Request, deps: CommunityDeps): Promise<Response> {
  const url = new URL(req.url);
  const token = url.searchParams.get("token")?.trim() || "";
  if (!token) {
    return htmlPage("Ogiltig länk", "Bekräftelselänken saknar token", "Kontrollera att du kopierade hela länken från mejlet.", deps.siteUrl, 400);
  }

  const tokenKey = `tokens/${sha256(token)}`;
  const record = await deps.store.getJson<TokenRecord>(tokenKey);
  if (!record) {
    return htmlPage("Ogiltig eller använd länk", "Länken gäller inte längre", "Bekräftelselänkar kan bara användas en gång och går ut efter 24 timmar.", deps.siteUrl, 400);
  }

  await deps.store.deleteKey(tokenKey);
  const now = deps.now?.() ?? new Date();
  if (new Date(record.expiresAt).getTime() < now.getTime()) {
    return htmlPage("Utgången länk", "Bekräftelselänken har gått ut", "Skicka in på nytt för att få en ny länk.", deps.siteUrl, 400);
  }

  const headers = new Headers();
  const isHttps = deps.siteUrl.startsWith("https://");

  if (record.type === "comment") {
    const comment = await deps.store.getJson<CommentRecord>(record.commentKey);
    if (!comment) {
      return htmlPage("Hittades inte", "Kommentaren finns inte kvar", "Den kan redan ha tagits bort.", deps.siteUrl, 404);
    }
    comment.status = "published";
    comment.verifiedAt = now.toISOString();
    await deps.store.setJson(record.commentKey, comment);

    if (deps.secret) {
      const signed = signReaderSession(
        { name: record.authorName, ...(record.authorRole ? { role: record.authorRole } : {}), emailHash: record.emailHash },
        deps.secret,
        now.getTime(),
      );
      headers.set("Set-Cookie", buildSessionCookie(signed, isHttps));
    }
    headers.set("Location", `${deps.siteUrl}/artikel/${record.slug}?kommentar=bekraftad#kommentarer`);
    return new Response(null, { status: 302, headers });
  }

  const subKey = `subscribers/${record.emailHash}`;
  const sub = await deps.store.getJson<SubscriberRecord>(subKey);
  if (sub) {
    sub.status = "confirmed";
    sub.confirmedAt = now.toISOString();
    await deps.store.setJson(subKey, sub);
  }
  if (deps.secret && sub) {
    const signed = signReaderSession(
      { name: record.authorName || sub.name || "Läsare", emailHash: record.emailHash },
      deps.secret,
      now.getTime(),
    );
    headers.set("Set-Cookie", buildSessionCookie(signed, isHttps));
  }
  headers.set("Location", `${deps.siteUrl}/?prenumeration=bekraftad`);
  return new Response(null, { status: 302, headers });
}

export async function handleUnsubscribe(req: Request, deps: CommunityDeps): Promise<Response> {
  const url = new URL(req.url);
  const token = url.searchParams.get("token")?.trim() || "";
  if (!token) {
    return htmlPage("Ogiltig länk", "Avregistreringslänken saknar token", "Kontrollera länken i mejlet.", deps.siteUrl, 400);
  }
  const unsubKey = `unsub/${sha256(token)}`;
  const ref = await deps.store.getJson<{ emailHash: string }>(unsubKey);
  if (!ref) {
    return htmlPage("Redan avregistrerad", "Avregistreringen är klar", "Adressen är redan borttagen från morgonbrevet.", deps.siteUrl, 200);
  }
  const subKey = `subscribers/${ref.emailHash}`;
  const sub = await deps.store.getJson<SubscriberRecord>(subKey);
  if (sub) {
    await deps.store.setJson(subKey, {
      email: "",
      emailHash: sub.emailHash,
      status: "unsubscribed",
      createdAt: sub.createdAt,
      unsubscribedAt: (deps.now?.() ?? new Date()).toISOString(),
    } satisfies SubscriberRecord);
  }
  await deps.store.deleteKey(unsubKey);
  return htmlPage(
    "Avregistrerad",
    "Du är nu avregistrerad",
    "Din e-postadress har tagits bort från Positronics morgonbrev.",
    deps.siteUrl,
    200,
  );
}

export async function handleAdminDigest(req: Request, deps: CommunityDeps): Promise<Response> {
  if (!deps.adminToken) return json({ error: "POSITRONIC_ADMIN_TOKEN är inte konfigurerad." }, 503);
  if (!isAuthorizedAdmin(req, deps.adminToken)) return json({ error: "Obehörig." }, 401);

  const now = deps.now?.() ?? new Date();
  const url = new URL(req.url);
  const sinceRaw = url.searchParams.get("since");
  const sinceMs = sinceRaw ? Date.parse(sinceRaw) : now.getTime() - 24 * 60 * 60 * 1000;
  const sinceIso = Number.isNaN(sinceMs) ? new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString() : new Date(sinceMs).toISOString();
  const includeEmails = url.searchParams.get("includeEmails") === "1";

  const commentKeys = await deps.store.listKeys("comments/");
  const allComments = (await Promise.all(commentKeys.map((k) => deps.store.getJson<CommentRecord>(k)))).filter(
    (c): c is CommentRecord => c !== null,
  );

  const publishedRecent = allComments
    .filter((c) => c.status === "published" && c.createdAt >= sinceIso)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((c) => ({ key: c.key, ...toPublicComment(c) }));

  const pendingModeration = allComments
    .filter((c) => c.status === "pending_moderation")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((c) => ({ key: c.key, ...toPublicComment(c) }));

  const subKeys = await deps.store.listKeys("subscribers/");
  const allSubs = (await Promise.all(subKeys.map((k) => deps.store.getJson<SubscriberRecord>(k)))).filter(
    (s): s is SubscriberRecord => s !== null,
  );

  const confirmedSubs = allSubs.filter((s) => s.status === "confirmed");
  return json({
    generatedAt: now.toISOString(),
    since: sinceIso,
    comments: {
      totalPublished: allComments.filter((c) => c.status === "published").length,
      publishedRecent,
      pendingModeration,
    },
    subscribers: {
      confirmed: confirmedSubs.length,
      pending: allSubs.filter((s) => s.status === "pending" || s.status === "pending_no_mailer").length,
      unsubscribed: allSubs.filter((s) => s.status === "unsubscribed").length,
      recentConfirmed: confirmedSubs.filter((s) => (s.confirmedAt ?? s.createdAt) >= sinceIso).length,
      ...(includeEmails ? { confirmedList: confirmedSubs.map((s) => ({ email: s.email, name: s.name ?? null, confirmedAt: s.confirmedAt ?? null })) } : {}),
    },
  });
}

export async function handleAdminModerate(req: Request, deps: CommunityDeps): Promise<Response> {
  if (!deps.adminToken) return json({ error: "POSITRONIC_ADMIN_TOKEN är inte konfigurerad." }, 503);
  if (!isAuthorizedAdmin(req, deps.adminToken)) return json({ error: "Obehörig." }, 401);

  let payload: Record<string, unknown>;
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Ogiltigt JSON-format." }, 400);
  }
  const key = typeof payload.key === "string" ? payload.key : "";
  const action = typeof payload.action === "string" ? payload.action : "";
  if (!key.startsWith("comments/")) return json({ error: "Ogiltig kommentarnyckel." }, 400);

  if (action === "delete") {
    await deps.store.deleteKey(key);
    return json({ ok: true, key, action });
  }
  const record = await deps.store.getJson<CommentRecord>(key);
  if (!record) return json({ error: "Kommentaren hittades inte." }, 404);

  if (action === "publish") {
    record.status = "published";
    record.verifiedAt = (deps.now?.() ?? new Date()).toISOString();
    await deps.store.setJson(key, record);
    return json({ ok: true, key, action });
  }
  if (action === "hide") {
    record.status = "hidden";
    await deps.store.setJson(key, record);
    return json({ ok: true, key, action });
  }
  return json({ error: "Okänd åtgärd. Använd publish, hide eller delete." }, 400);
}
