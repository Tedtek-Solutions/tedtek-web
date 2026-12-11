import { Suspense } from "react";

import { createMetadata } from "@/lib/seo/metadata";
import { OnboardingWizard } from "@/features/onboarding/components/onboarding-wizard";

export const metadata = createMetadata({
  title: "Create Your Business Website",
  description:
    "Start configuring your business website with Tedtek Solutions.",
  path: "/get-started",
  noIndex: true,
});

interface GetStartedPageProps {
  searchParams: Promise<{
    package?: string | string[];
  }>;
}

async function OnboardingContent({
  searchParams,
}: GetStartedPageProps) {
  const params = await searchParams;

  const selectedPackage =
    typeof params.package === "string"
      ? params.package
      : null;

  return (
    <OnboardingWizard
      key={selectedPackage ?? "default"}
      initialOffer={selectedPackage}
    />
  );
}

export default function Page({
  searchParams,
}: GetStartedPageProps) {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          className="py-20 text-center text-muted-foreground"
        >
          Loading website setup...
        </div>
      }
    >
      <OnboardingContent searchParams={searchParams} />
    </Suspense>
  );
}