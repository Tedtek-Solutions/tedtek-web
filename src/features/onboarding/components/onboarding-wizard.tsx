"use client";

import { introductoryOffers } from "@/content/offers/introductory-offers";

import { useOnboarding } from "../hooks/use-onboarding";
import { canStartPreview } from "../lib/preview-availability";

import { OnboardingProgress } from "./onboarding-progress";
import { PackageStep } from "./steps/package-step";
import { BusinessStep } from "./steps/business-step";
import { ServicesStep } from "./steps/services-step";
import { ContactStep } from "./steps/contact-step";
import { BrandingStep } from "./steps/branding-step";
import { ReviewStep } from "./steps/review-step";

interface OnboardingWizardProps {
  initialOffer: string | null;
}

export function OnboardingWizard({
  initialOffer,
}: OnboardingWizardProps) {
  const {
    step,
    draft,
    selectOffer,
    continueFromPackage,
    saveBusiness,
    saveServices,
    saveContact,
    saveBranding,
    goBack,
    reset,
  } = useOnboarding(initialOffer);

  const selectedOffer = introductoryOffers.find(
    (offer) => offer.slug === draft.offerSlug,
  );

  return (
    <div className="mx-auto w-full max-w-3xl">
      <OnboardingProgress currentStep={step} />

      <div className="mt-10 rounded-2xl border bg-card p-6 shadow-sm sm:p-10">
        {step === "package" && (
          <>
            {initialOffer &&
              !canStartPreview(initialOffer) && (
                <p
                  role="status"
                  className="mb-6 rounded-lg bg-muted p-4 text-sm"
                >
                  The requested package is not yet
                  available for automated setup.
                  Please select Get Online.
                </p>
              )}

            <PackageStep
              selectedOffer={draft.offerSlug}
              onSelect={selectOffer}
              onContinue={continueFromPackage}
            />
          </>
        )}

        {step === "business" && (
          <BusinessStep
            business={draft.business}
            onContinue={saveBusiness}
            onBack={goBack}
          />
        )}

        {step === "services" && (
          <ServicesStep
            services={draft.services}
            onContinue={saveServices}
            onBack={goBack}
          />
        )}

        {step === "contact" && (
          <ContactStep
            contact={draft.contact}
            onContinue={saveContact}
            onBack={goBack}
          />
        )}

        {step === "branding" && (
          <BrandingStep
            branding={draft.branding}
            businessName={draft.business.name}
            onContinue={saveBranding}
            onBack={goBack}
          />
        )}

        {step === "review" &&
          (selectedOffer ? (
            <ReviewStep
              business={draft.business}
              services={draft.services}
              contact={draft.contact}
              branding={draft.branding}
              offer={selectedOffer}
              onBack={goBack}
            />
          ) : (
            <div className="py-8 text-center">
              <h2 className="text-xl font-semibold">
                No package selected
              </h2>

              <p className="mt-3 text-muted-foreground">
                Select a website package to continue.
              </p>

              <button
                type="button"
                onClick={reset}
                className="mt-6 rounded-lg bg-primary px-5 py-3 text-primary-foreground"
              >
                Select package
              </button>
            </div>
          ))}
      </div>

      {selectedOffer && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-5">
          <div>
            <p className="text-xs text-muted-foreground">
              Selected package
            </p>

            <p className="mt-1 font-semibold">
              {selectedOffer.name}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xl font-bold">
              {new Intl.NumberFormat("en-NG", {
                style: "currency",
                currency: selectedOffer.currency,
                maximumFractionDigits: 0,
              }).format(selectedOffer.price)}
            </p>

            <p className="text-xs text-muted-foreground">
              Estimated setup fee
            </p>
          </div>
        </div>
      )}

      <p className="mt-6 text-center text-xs text-muted-foreground">
        This draft is temporary. Refreshing or leaving
        this page may discard your information.
      </p>
    </div>
  );
}