import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";

export function HeroSection() {
  return (
    <Section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-40 size-[500px] rounded-full bg-primary/5 blur-3xl"
      />

      <Container className="relative">
        <div className="max-w-4xl">
          <span className="mb-6 inline-block text-sm font-semibold tracking-wider text-primary uppercase">
            Digital solutions for modern businesses
          </span>

          <h1 className="text-5xl font-bold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
            Get online. Get customers.
            <span className="block text-primary">
              Grow your business.
            </span>
          </h1>

          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
            Professional websites, lead generation solutions,
            business automation and custom software designed
            to move your business forward.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="#introductory-offers"
              className="inline-flex items-center gap-3 rounded-lg bg-primary px-6 py-4 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Explore website packages
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  );
}