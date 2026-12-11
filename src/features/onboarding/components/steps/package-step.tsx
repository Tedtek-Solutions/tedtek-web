import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { introductoryOffers } from "@/content/offers/introductory-offers";

import {
  canStartPreview,
  type PilotOfferSlug,
} from "../../lib/preview-availability";

interface PackageStepProps {
  selectedOffer: PilotOfferSlug | null;
  onSelect: (slug: PilotOfferSlug) => void;
  onContinue: () => void;
}

export function PackageStep({
  selectedOffer,
  onSelect,
  onContinue,
}: PackageStepProps) {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">
        Choose your website package
      </h1>

      <p className="mt-3 text-muted-foreground">
        Select the package that best matches your
        business needs.
      </p>

      <fieldset className="mt-8 space-y-4">
        <legend className="sr-only">
          Website packages
        </legend>

        {introductoryOffers.map((offer) => {
          const available = canStartPreview(offer.slug);
          const selected = selectedOffer === offer.slug;

          const price = new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: offer.currency,
            maximumFractionDigits: 0,
          }).format(offer.price);

          return (
            <label
              key={offer.slug}
              className={cn(
                "block rounded-xl border p-5 transition-colors",
                selected && "border-primary bg-primary/5",
                available
                  ? "cursor-pointer hover:border-primary"
                  : "cursor-not-allowed opacity-60",
              )}
            >
              <div className="flex items-start gap-4">
                <input
                  type="radio"
                  name="website-package"
                  checked={selected}
                  disabled={!available}
                  onChange={() => {
                    if (canStartPreview(offer.slug)) {
                      onSelect(offer.slug);
                    }
                  }}
                  className="mt-1 size-4 accent-primary"
                />

                <div className="flex-1">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-lg font-semibold">
                      {offer.name}
                    </span>

                    <span className="text-lg font-bold">
                      {price}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-muted-foreground">
                    {offer.description}
                  </p>

                  <p className="mt-3 text-xs font-medium text-muted-foreground">
                    {available
                      ? "Available to start setup"
                      : "Coming soon"}
                  </p>
                </div>
              </div>
            </label>
          );
        })}
      </fieldset>

      <button
        type="button"
        disabled={!selectedOffer}
        onClick={onContinue}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-4 font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
      >
        Continue
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>

      <p  className="mt-4 text-center text-sm text-muted-foreground">
        No payment required to start.
      </p>
    </div>
  );
}