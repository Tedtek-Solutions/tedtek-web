import { PricingPage } from "@/features/offers/pricing-page";
import { createMetadata } from "@/lib/seo/metadata";

export const metadata = createMetadata({
  title: "Website Design Prices & Packages in Nigeria",

  description:
    "Compare Tedtek Solutions' introductory website packages for Nigerian businesses, including planned features, setup prices and lead generation solutions.",

  path: "/pricing",

  noIndex: true,
});

export default function Page() {
  return <PricingPage />;
}