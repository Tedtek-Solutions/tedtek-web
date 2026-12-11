import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "/",
    "/tools",
    "/tools/website-cost-calculator",
  ];

  return routes.map((route) => ({
    url: new URL(route, siteConfig.url).toString(),
  }));
}