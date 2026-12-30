import type { Config } from "@netlify/functions";
import { loadProductionDeps } from "./_lib/env.ts";
import { handleUnsubscribe } from "./_lib/handlers.ts";

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "GET") return new Response("Method Not Allowed", { status: 405 });
  return handleUnsubscribe(req, loadProductionDeps());
}

export const config: Config = {
  path: "/api/unsubscribe",
};
