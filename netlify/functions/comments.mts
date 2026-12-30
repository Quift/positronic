import type { Config, Context } from "@netlify/functions";
import { loadProductionDeps } from "./_lib/env.ts";
import { handleGetComments, handlePostComment } from "./_lib/handlers.ts";

export default async function handler(req: Request, context: Context): Promise<Response> {
  const slug = context.params.slug || "";
  const deps = loadProductionDeps();
  if (req.method === "GET") return handleGetComments(req, slug, deps);
  if (req.method === "POST") return handlePostComment(req, slug, deps);
  return new Response("Method Not Allowed", { status: 405 });
}

export const config: Config = {
  path: "/api/comments/:slug",
};
