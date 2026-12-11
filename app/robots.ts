import type { MetadataRoute } from "next";
import { CANONICAL_ORIGIN } from "@/lib/auth/domain";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard",
        "/founder",
        "/settings",
        "/admin",
        "/chat/",
        "/team/",
        "/applications",
        "/notifications",
        "/projects/new",
        "/projects/*/board",
        "/projects/*/cycles",
        "/projects/*/list",
        "/projects/*/modules",
        "/projects/*/pages",
        "/projects/*/settings",
      ],
    },
    sitemap: `${CANONICAL_ORIGIN}/sitemap.xml`,
    host: CANONICAL_ORIGIN,
  };
}
