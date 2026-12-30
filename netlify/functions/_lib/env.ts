import { createResendMailer } from "./mail.ts";
import { createNetlifyStore } from "./store.ts";
import type { CommunityDeps } from "./types.ts";

export function loadProductionDeps(): CommunityDeps {
  const siteUrl = (process.env.SITE_URL || process.env.URL || "https://positronic.se").replace(/\/+$/, "");
  const from = process.env.COMMUNITY_FROM_EMAIL || "Positronic <redaktion@positronic.se>";
  return {
    store: createNetlifyStore(),
    mailer: createResendMailer(process.env.RESEND_API_KEY, from),
    secret: process.env.COMMUNITY_SECRET || "",
    adminToken: process.env.POSITRONIC_ADMIN_TOKEN || "",
    siteUrl,
  };
}
