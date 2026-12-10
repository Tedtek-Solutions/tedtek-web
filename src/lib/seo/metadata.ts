import type { Metadata } from "next";

import { siteConfig } from "@/config/site";

interface MetadataOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  noIndex?: boolean;
}

export function createMetadata({
  title,
  description,
  path,
  image,
  noIndex = false,
}: MetadataOptions): Metadata {
  const url = new URL(path, siteConfig.url).toString();
  const fullTitle = `${title} | ${siteConfig.name}`;

  return {
    title,
    description,

    alternates: {
      canonical: url,
    },

    robots: {
      index: !noIndex,
      follow: true,
    },

    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
      ...(image && {
        images: [{ url: image }],
      }),
    },

    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: fullTitle,
      description,
      ...(image && {
        images: [image],
      }),
    },
  };
}