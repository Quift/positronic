import type { Config } from "@netlify/functions";
import { loadProductionDeps } from "./_lib/env.ts";
import { handleAdminDigest, handleAdminModerate } from "./_lib/handlers.ts";

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const deps = loadProductionDeps();
  if (url.pathname === "/api/community/digest" && req.method === "GET") {
    return handleAdminDigest(req, deps);
  }
  if (url.pathname === "/api/community/moderate" && req.method === "POST") {
    return handleAdminModerate(req, deps);
  }
  return new Response("Method Not Allowed", { status: 405 });
}

export const config: Config = {
  path: ["/api/community/digest", "/api/community/moderate"],
};
