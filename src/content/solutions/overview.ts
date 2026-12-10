export interface SolutionOverview {
  slug: string;
  title: string;
  description: string;
}

export const solutions: readonly SolutionOverview[] = [
  {
    slug: "website-design",
    title: "Business Websites",
    description:
      "Establish a professional online presence with responsive, search-friendly websites built around your business.",
  },
  {
    slug: "lead-generation",
    title: "Lead Generation",
    description:
      "Turn website visitors into potential customers with conversion-focused digital experiences.",
  },
  {
    slug: "business-automation",
    title: "Business Automation",
    description:
      "Reduce repetitive work and streamline your business processes through intelligent automation.",
  },
  {
    slug: "custom-software",
    title: "Custom Software",
    description:
      "Solve complex business problems with scalable software tailored to your requirements.",
  },
];