import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";

import { OfferCard } from "@/features/offers/components/offer-card";
import { introductoryOffers } from "@/content/offers/introductory-offers";

export function IntroductoryOffersSection() {
  return (
    <Section
      id="introductory-offers"
      className="scroll-mt-20"
    >
      <Container>
        <SectionHeading
          eyebrow="Affordable digital solutions"
          title="Start small. Grow without limits."
          description="Choose a website package designed around your business needs, with transparent pricing and a simple self-service experience."
          align="center"
        />

        <div className="grid items-stretch gap-6 md:grid-cols-3">
          {introductoryOffers.map((offer) => (
            <OfferCard
              key={offer.slug}
              offer={offer}
            />
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Domain registration, hosting and recurring
          services are priced separately.
        </p>

        <div className="mt-8 flex justify-center">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"
          >
            Compare all website packages
            <ArrowRight
              className="size-4"
              aria-hidden="true"
            />
          </Link>
        </div>
      </Container>
    </Section>
  );
}