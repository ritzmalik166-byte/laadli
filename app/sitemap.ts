import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { properties } from "@/lib/properties";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...properties.map((p) => `/properties/${p.slug}/`), "/privacy-policy/", "/terms-of-use/", "/disclaimer/"].map((u) => ({ url: site.url + u }));
}
