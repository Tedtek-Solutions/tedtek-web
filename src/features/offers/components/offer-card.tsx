import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { cn } from "@/lib/utils";
import type { IntroductoryOffer } from "@/types/offer";
import { canStartPreview } from "@/features/onboarding/lib/preview-availability";
interface OfferCardProps {
  offer: IntroductoryOffer;
  showDetailsLink?: boolean;
}

export function OfferCard({
  offer,
  showDetailsLink = true,
}: OfferCardProps) {
  const formattedPrice = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: offer.currency,
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(offer.price);

  return (
    <article
      id={showDetailsLink ? undefined : offer.slug}
      className={cn(
        "relative flex h-full scroll-mt-28 flex-col",
        "rounded-2xl border bg-card p-6 lg:p-8",
        offer.recommended
          ? "border-2 border-primary"
          : "border-border"
      )}
    >
      {offer.recommended && (
        <span className="mb-4 w-fit rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          Recommended
        </span>
      )}

      <h3 className="text-2xl font-bold tracking-tight">
        {offer.name}
      </h3>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {offer.description}
      </p>

      <div className="my-6">
        <p className="text-4xl font-bold tracking-tight">
          {formattedPrice}
        </p>

        <p className="mt-2 text-sm text-muted-foreground">
          One-time setup fee
        </p>
      </div>

      <div className="border-t border-border pt-6">
        <p className="mb-4 text-sm font-semibold">
          What&apos;s included:
        </p>

        <ul className="space-y-4">
          {offer.features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-3 text-sm"
            >
              <Check
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />

              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto pt-8">
        {showDetailsLink && (
          <Link
            href={`/pricing#${offer.slug}`}
            className={cn(
              "inline-flex w-full items-center justify-center gap-2",
              "rounded-lg px-5 py-3 text-sm font-semibold",
              "transition-colors",
              offer.recommended
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "border border-border hover:bg-muted"
            )}
          >
            View package
            <ArrowRight
              className="size-4"
              aria-hidden="true"
            />
          </Link>
        )}

        {!showDetailsLink && canStartPreview(offer.slug) && (
          <Link
            href={`/get-started?package=${offer.slug}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Start website setup

            <ArrowRight
              className="size-4"
              aria-hidden="true"
            />
          </Link>
        )}
        
        {offer.status === "coming-soon" && (
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Coming soon — not yet available to order
          </p>
        )}
      </div>
    </article>
  );
}