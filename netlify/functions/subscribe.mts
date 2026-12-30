import type { Config } from "@netlify/functions";
import { loadProductionDeps } from "./_lib/env.ts";
import { handleSubscribe } from "./_lib/handlers.ts";

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  return handleSubscribe(req, loadProductionDeps());
}

export const config: Config = {
  path: "/api/subscribe",
};
