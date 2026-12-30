import assert from "node:assert/strict";
import test from "node:test";
import {
  handleAdminDigest,
  handleAdminModerate,
  handleGetComments,
  handlePostComment,
  handleSubscribe,
  handleUnsubscribe,
  handleVerify,
} from "../netlify/functions/_lib/handlers.ts";
import { createMemoryStore } from "../netlify/functions/_lib/store.ts";

function makeDeps(nowIso = "2026-12-30T10:00:00.000Z") {
  const sent = [];
  const store = createMemoryStore();
  let current = new Date(nowIso);
  return {
    sent,
    setNow(iso) {
      current = new Date(iso);
    },
    deps: {
      store,
      mailer: {
        async send(msg) {
          sent.push(msg);
        },
      },
      secret: "test-community-secret-32-bytes-minimum",
      adminToken: "test-admin-secret-token",
      siteUrl: "https://positronic.se",
      now: () => current,
    },
  };
}

function extractUrl(text, pattern) {
  const match = text.match(pattern);
  assert.ok(match, `Expected URL matching ${pattern} in:\n${text}`);
  return match[0];
}

test("comment flow: email verification publishes comment, sets signed cookie, and allows direct follow-up", async () => {
  const { deps, sent } = makeDeps();
  const slug = "pjm-saknar-16313-mw";

  // 1. Honeypot bots are silently ignored
  const botRes = await handlePostComment(
    new Request(`https://positronic.se/api/comments/${slug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Bot", email: "bot@spam.test", body: "Buy crypto", website: "http://spam" }),
    }),
    slug,
    deps,
  );
  assert.equal(botRes.status, 200);
  assert.equal((await botRes.json()).status, "ignored");
  assert.equal(sent.length, 0);

  // 2. First comment requires email verification
  const post1 = await handlePostComment(
    new Request(`https://positronic.se/api/comments/${slug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Anna Lind",
        role: "Marknadschef, Nordbolag",
        email: "anna@nordbolag.se",
        body: "Intressant analys av kapacitetsbristen.",
        startedAt: Date.parse("2026-12-30T09:59:50.000Z"),
      }),
    }),
    slug,
    deps,
  );
  assert.equal(post1.status, 202);
  assert.equal((await post1.json()).status, "pending_email");
  assert.equal(sent.length, 1);

  // Not yet visible publicly
  const listBefore = await (await handleGetComments(new Request(`https://positronic.se/api/comments/${slug}`), slug, deps)).json();
  assert.equal(listBefore.comments.length, 0);

  // 3. Click verification link -> publishes + sets signed cookie
  const verifyUrl = extractUrl(sent[0].text, /https:\/\/positronic\.se\/api\/verify\?token=[^\s]+/);
  const verifyRes = await handleVerify(new Request(verifyUrl), deps);
  assert.equal(verifyRes.status, 302);
  assert.equal(verifyRes.headers.get("location"), `https://positronic.se/artikel/${slug}?kommentar=bekraftad#kommentarer`);
  const setCookie = verifyRes.headers.get("set-cookie");
  assert.ok(setCookie && setCookie.includes("positronic_reader="), "Expected signed reader cookie");
  const cookiePair = setCookie.split(";")[0];

  // Token cannot be reused
  const replayRes = await handleVerify(new Request(verifyUrl), deps);
  assert.equal(replayRes.status, 400);

  // Visible publicly now, without leaking email
  const listAfter = await (
    await handleGetComments(
      new Request(`https://positronic.se/api/comments/${slug}`, { headers: { Cookie: cookiePair } }),
      slug,
      deps,
    )
  ).json();
  assert.equal(listAfter.comments.length, 1);
  assert.equal(listAfter.comments[0].authorName, "Anna Lind");
  assert.equal(listAfter.comments[0].authorRole, "Marknadschef, Nordbolag");
  assert.equal("emailHash" in listAfter.comments[0], false);
  assert.equal(listAfter.reader?.name, "Anna Lind");

  // 4. Follow-up reply using verified cookie publishes immediately with zero new email
  const post2 = await handlePostComment(
    new Request(`https://positronic.se/api/comments/${slug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookiePair },
      body: JSON.stringify({
        body: "Hur ser siffrorna ut i Sverige?",
        parentId: listAfter.comments[0].id,
      }),
    }),
    slug,
    deps,
  );
  assert.equal(post2.status, 201);
  const p2Json = await post2.json();
  assert.equal(p2Json.status, "published");
  assert.equal(p2Json.comment.parentId, listAfter.comments[0].id);
  assert.equal(sent.length, 1);
});

test("subscribe -> verify -> unsubscribe flow and admin digest/moderation", async () => {
  const { deps, sent } = makeDeps();

  // Subscribe
  const subRes = await handleSubscribe(
    new Request("https://positronic.se/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "erik@bygg.se", name: "Erik" }),
    }),
    deps,
  );
  assert.equal(subRes.status, 202);
  assert.equal(sent.length, 1);

  const verifyUrl = extractUrl(sent[0].text, /https:\/\/positronic\.se\/api\/verify\?token=[^\s]+/);
  const unsubUrl = extractUrl(sent[0].text, /https:\/\/positronic\.se\/api\/unsubscribe\?token=[^\s]+/);

  const verifyRes = await handleVerify(new Request(verifyUrl), deps);
  assert.equal(verifyRes.status, 302);
  assert.equal(verifyRes.headers.get("location"), "https://positronic.se/?prenumeration=bekraftad");

  // Admin digest requires bearer token
  const unauth = await handleAdminDigest(new Request("https://positronic.se/api/community/digest"), deps);
  assert.equal(unauth.status, 401);

  const digestRes = await handleAdminDigest(
    new Request("https://positronic.se/api/community/digest?includeEmails=1", {
      headers: { Authorization: "Bearer test-admin-secret-token" },
    }),
    deps,
  );
  assert.equal(digestRes.status, 200);
  const digest = await digestRes.json();
  assert.equal(digest.subscribers.confirmed, 1);
  assert.equal(digest.subscribers.confirmedList[0].email, "erik@bygg.se");

  // Unsubscribe removes email PII
  const unsubRes = await handleUnsubscribe(new Request(unsubUrl), deps);
  assert.equal(unsubRes.status, 200);
  const digestAfter = await (
    await handleAdminDigest(
      new Request("https://positronic.se/api/community/digest?includeEmails=1", {
        headers: { Authorization: "Bearer test-admin-secret-token" },
      }),
      deps,
    )
  ).json();
  assert.equal(digestAfter.subscribers.confirmed, 0);
  assert.equal(digestAfter.subscribers.unsubscribed, 1);

  // Moderation: post without mailer -> pending_moderation -> publish -> hide
  const noMailDeps = { ...deps, mailer: null };
  const pRes = await handlePostComment(
    new Request("https://positronic.se/api/comments/pjm-saknar-16313-mw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Bo", email: "bo@example.se", body: "Test utan mailer." }),
    }),
    "pjm-saknar-16313-mw",
    noMailDeps,
  );
  assert.equal(pRes.status, 202);
  assert.equal((await pRes.json()).status, "pending_moderation");

  const d2 = await (
    await handleAdminDigest(
      new Request("https://positronic.se/api/community/digest", {
        headers: { Authorization: "Bearer test-admin-secret-token" },
      }),
      noMailDeps,
    )
  ).json();
  assert.equal(d2.comments.pendingModeration.length, 1);
  const key = d2.comments.pendingModeration[0].key;

  const modPub = await handleAdminModerate(
    new Request("https://positronic.se/api/community/moderate", {
      method: "POST",
      headers: { Authorization: "Bearer test-admin-secret-token", "Content-Type": "application/json" },
      body: JSON.stringify({ key, action: "publish" }),
    }),
    noMailDeps,
  );
  assert.equal(modPub.status, 200);

  const visible = await (
    await handleGetComments(new Request("https://positronic.se/api/comments/pjm-saknar-16313-mw"), "pjm-saknar-16313-mw", noMailDeps)
  ).json();
  assert.equal(visible.comments.length, 1);

  await handleAdminModerate(
    new Request("https://positronic.se/api/community/moderate", {
      method: "POST",
      headers: { Authorization: "Bearer test-admin-secret-token", "Content-Type": "application/json" },
      body: JSON.stringify({ key, action: "hide" }),
    }),
    noMailDeps,
  );
  const hidden = await (
    await handleGetComments(new Request("https://positronic.se/api/comments/pjm-saknar-16313-mw"), "pjm-saknar-16313-mw", noMailDeps)
  ).json();
  assert.equal(hidden.comments.length, 0);
});
