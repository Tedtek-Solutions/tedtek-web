import { Calculator, ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";

import { createMetadata } from "@/lib/seo/metadata";

export const metadata = createMetadata({
  title: "Free Business & Website Tools",
  description:
    "Explore Tedtek's free digital business tools. Estimate website costs and make informed decisions about your business's online presence.",
  path: "/tools",
});

export default function Page() {
  return (
    <>
      <Section className="bg-brand-light">
        <Container className="text-center">
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
            Free tools for growing businesses
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Make better decisions about your digital
            presence with simple, practical business tools.
          </p>
        </Container>
      </Section>

      <Section>
        <Container>
          <h2 className="mb-8 text-2xl font-bold">
            Available tools
          </h2>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/tools/website-cost-calculator"
              className="group rounded-2xl border bg-card p-8 transition-shadow hover:shadow-lg"
            >
              <div className="mb-6 flex size-12 items-center justify-center rounded-lg bg-brand-light text-primary">
                <Calculator aria-hidden="true" />
              </div>

              <h3 className="text-xl font-semibold">
                Website Cost Calculator
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Estimate your website setup costs based
                on your business requirements.
              </p>

              <span className="mt-6 flex items-center gap-2 font-semibold text-primary">
                Use calculator
                <ArrowRight
                  className="size-4"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}