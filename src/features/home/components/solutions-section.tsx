import {
  Globe,
  TrendingUp,
  Settings,
  Code2,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { solutions } from "@/content/solutions/overview";

const solutionIcons: Record<string, LucideIcon> = {
  "website-design": Globe,
  "lead-generation": TrendingUp,
  "business-automation": Settings,
  "custom-software": Code2,
};

export function SolutionsSection() {
  return (
    <Section
      id="solutions"
      variant="muted"
      className="scroll-mt-20"
    >
      <Container>
        <SectionHeading
          eyebrow="Our solutions"
          title="Digital solutions for every stage of growth."
          description="From establishing your online presence to automating complex business processes, we build technology around your business objectives."
          align="center"
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {solutions.map((solution) => {
            const Icon = solutionIcons[solution.slug] ?? Globe;

            return (
              <article
                key={solution.slug}
                className="rounded-xl border border-border bg-card p-6 transition-shadow hover:shadow-lg"
              >
                <div className="mb-6 flex size-12 items-center justify-center rounded-lg bg-brand-light text-primary">
                  <Icon size={24} aria-hidden="true" />
                </div>

                <h3 className="text-xl font-semibold">
                  {solution.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {solution.description}
                </p>
              </article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}