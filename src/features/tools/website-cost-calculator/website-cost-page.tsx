import Link from "next/link";

import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";

import { WebsiteCalculator } from "./components/website-calculator";

const faqs = [
  {
    question: "How much does a business website cost in Nigeria?",
    answer:
      "Website costs depend on the number of pages, functionality, design requirements and ongoing services. Use our calculator to estimate the cost of a website based on Tedtek's introductory packages.",
  },
  {
    question: "Does the estimate include hosting and domain registration?",
    answer:
      "No. The calculator estimates the initial website setup fee. Hosting, domain registration and recurring services are priced separately.",
  },
  {
    question: "Can I calculate the cost of an e-commerce website?",
    answer:
      "The calculator identifies requirements that need a custom quotation, including online payments and e-commerce functionality.",
  },
  {
    question: "Is the website cost calculator free?",
    answer:
      "Yes. You can use the calculator without creating an account or providing payment information.",
  },
];

export function WebsiteCostPage() {
  return (
    <>
      <Section className="bg-brand-light">
        <Container className="text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-primary">
            Free business tools
          </span>

          <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-bold tracking-tight md:text-6xl">
            Website Cost Calculator in Nigeria
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Estimate how much it will cost to build a
            professional website for your business.
            Select your requirements and discover the
            appropriate website package.
          </p>

          <p className="mt-5 text-sm font-medium">
            Free to use. No registration required.
          </p>
        </Container>
      </Section>

      <Section>
        <Container>
          <WebsiteCalculator />
        </Container>
      </Section>

      <Section variant="muted">
        <Container>
          <SectionHeading
            title="What affects the cost of a business website?"
            description="Understanding your website requirements helps you choose the right solution and avoid unnecessary expenses."
          />

          <div className="grid gap-8 md:grid-cols-2">
            <article>
              <h3 className="text-xl font-semibold">
                Number of website pages
              </h3>

              <p className="mt-3 text-muted-foreground">
                Larger websites require more content and
                structure. A single-page website may be
                sufficient for a small service business,
                while an established company may need
                dedicated service pages.
              </p>
            </article>

            <article>
              <h3 className="text-xl font-semibold">
                Website functionality
              </h3>

              <p className="mt-3 text-muted-foreground">
                Content management, lead capture and
                e-commerce functionality can increase
                the complexity and cost of a website.
              </p>
            </article>

            <article>
              <h3 className="text-xl font-semibold">
                Design and content
              </h3>

              <p className="mt-3 text-muted-foreground">
                Reusable professional templates can
                reduce development costs compared with
                fully bespoke website designs.
              </p>
            </article>

            <article>
              <h3 className="text-xl font-semibold">
                Hosting and maintenance
              </h3>

              <p className="mt-3 text-muted-foreground">
                Consider recurring expenses such as
                domain renewals, hosting, maintenance
                and third-party services.
              </p>
            </article>
          </div>
        </Container>
      </Section>

      <Section>
        <Container className="max-w-4xl">
          <SectionHeading
            title="Frequently asked questions"
            description="Everything you need to know about estimating your website costs."
          />

          <div className="divide-y divide-border">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="py-6"
              >
                <summary className="cursor-pointer text-lg font-semibold">
                  {faq.question}
                </summary>

                <p className="mt-4 leading-relaxed text-muted-foreground">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </Container>
      </Section>

      <Section variant="dark">
        <Container className="text-center">
          <h2 className="text-3xl font-bold md:text-4xl">
            Find the right website for your business
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-slate-300">
            Explore our introductory website packages and
            compare their features and estimated setup costs.
          </p>

          <Link
            href="/pricing"
            className="mt-8 inline-flex rounded-lg bg-primary px-6 py-4 font-semibold text-primary-foreground"
          >
            Compare website packages
          </Link>
        </Container>
      </Section>
    </>
  );
}