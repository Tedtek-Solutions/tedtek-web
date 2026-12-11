import { WebsiteCostPage } from "@/features/tools/website-cost-calculator/website-cost-page";

import { createMetadata } from "@/lib/seo/metadata";

export const metadata = createMetadata({
  title: "Free Website Cost Calculator in Nigeria",

  description:
    "Calculate the estimated cost of building a business website in Nigeria. Compare website features, page requirements and Tedtek's introductory website packages for free.",

  path: "/tools/website-cost-calculator",
});

export default function Page() {
  return <WebsiteCostPage />;
}