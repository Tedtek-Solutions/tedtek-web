import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";

import { OfferCard } from "./components/offer-card";
import { introductoryOffers } from "@/content/offers/introductory-offers";

export function PricingPage() {
  return (
    <>
      <Section className="bg-brand-light">
        <Container className="text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-primary">
            Simple, transparent pricing
          </span>

          <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-bold tracking-tight md:text-6xl">
            Affordable website packages for businesses
            in Nigeria
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Find the right digital solution for your business,
            from establishing your online presence to capturing
            and managing customer enquiries.
          </p>
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeading
            title="Choose your website package"
            description="Compare our planned introductory offers and choose the features your business needs."
            align="center"
          />

          <div className="grid items-stretch gap-6 md:grid-cols-3">
            {introductoryOffers.map((offer) => (
              <OfferCard
                key={offer.slug}
                offer={offer}
                showDetailsLink={false}
              />
            ))}
          </div>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Prices shown are introductory setup prices.
            Hosting, domains and recurring services are
            charged separately. Online ordering is not yet
            available.
          </p>
        </Container>
      </Section>

      <Section variant="muted">
        <Container>
          <SectionHeading
            title="How our website packages will work"
            description="A streamlined self-service experience designed to remove the complexity of launching a business website."
            align="center"
          />

          <div className="grid gap-8 md:grid-cols-3">
            <article>
              <span className="text-4xl font-bold text-primary">
                01
              </span>
              <h3 className="mt-4 text-xl font-semibold">
                Choose your package
              </h3>
              <p className="mt-3 text-muted-foreground">
                Select the features and website package
                that match your business objectives.
              </p>
            </article>

            <article>
              <span className="text-4xl font-bold text-primary">
                02
              </span>
              <h3 className="mt-4 text-xl font-semibold">
                Generate your website
              </h3>
              <p className="mt-3 text-muted-foreground">
                Provide your business information, select
                a template and preview your website.
              </p>
            </article>

            <article>
              <span className="text-4xl font-bold text-primary">
                03
              </span>
              <h3 className="mt-4 text-xl font-semibold">
                Pay and publish
              </h3>
              <p className="mt-3 text-muted-foreground">
                Complete your payment and have your website
                automatically provisioned and deployed.
              </p>
            </article>
          </div>
        </Container>
      </Section>
    </>
  );
}