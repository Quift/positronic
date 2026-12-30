import type { MetadataRoute } from "next";
import { sajt } from "@/lib/innehall";

export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return sajt.status === "utkast" ? { rules: { userAgent: "*", disallow: "/" } } : { rules: { userAgent: "*", allow: "/" }, sitemap: `${sajt.url}/sitemap.xml` };
}
