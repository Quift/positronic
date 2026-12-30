import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { ReaderSession } from "./types.ts";

export const READER_COOKIE_NAME = "positronic_reader";
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

export function sha256(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function randomToken(): string {
  return randomBytes(32).toString("base64url");
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function signReaderSession(
  input: Omit<ReaderSession, "exp">,
  secret: string,
  nowMs = Date.now(),
): string {
  const payload: ReaderSession = {
    ...input,
    exp: Math.floor(nowMs / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", secret).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function parseCookies(header: string | null): Record<string, string> {
  if (!header) return {};
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

export function verifyReaderSession(
  cookieHeader: string | null,
  secret: string,
  nowMs = Date.now(),
): ReaderSession | null {
  if (!secret || !cookieHeader) return null;
  const raw = parseCookies(cookieHeader)[READER_COOKIE_NAME];
  if (!raw) return null;
  const dot = raw.indexOf(".");
  if (dot <= 0) return null;
  const encoded = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const expected = createHmac("sha256", secret).update(encoded).digest("base64url");
  if (!timingSafeEqualStr(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as ReaderSession;
    if (!parsed || typeof parsed.emailHash !== "string" || typeof parsed.name !== "string" || typeof parsed.exp !== "number") {
      return null;
    }
    if (parsed.exp < Math.floor(nowMs / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function buildSessionCookie(token: string, secure: boolean): string {
  const parts = [
    `${READER_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    `Max-Age=${SESSION_TTL_SECONDS}`,
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}
