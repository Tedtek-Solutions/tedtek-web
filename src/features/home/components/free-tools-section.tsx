import Link from "next/link";
import { Calculator, ArrowRight } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";

export function FreeToolsSection() {
  return (
    <Section variant="dark" id="free-tools">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="text-sm font-semibold uppercase tracking-wider text-blue-300">
              Free business tools
            </span>

            <h2 className="mt-5 text-3xl font-bold tracking-tight md:text-5xl">
              Make smarter digital decisions.
            </h2>

            <p className="mt-6 max-w-xl leading-relaxed text-slate-300">
              Understand what your business needs before
              spending money. Explore our free tools to
              estimate costs and plan your online presence.
            </p>

            <Link
              href="/tools"
              className="mt-8 inline-flex items-center gap-2 font-semibold text-blue-300 hover:underline"
            >
              Explore free tools
              <ArrowRight
                className="size-4"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/5 p-8">
            <Calculator
              className="size-10 text-blue-300"
              aria-hidden="true"
            />

            <h3 className="mt-6 text-2xl font-semibold">
              How much will your website cost?
            </h3>

            <p className="mt-4 text-slate-300">
              Get an instant estimate based on your
              business requirements.
            </p>

            <Link
              href="/tools/website-cost-calculator"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-4 font-semibold text-primary-foreground"
            >
              Calculate website cost
              <ArrowRight
                className="size-4"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  );
}