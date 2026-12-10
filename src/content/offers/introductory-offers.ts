import type { IntroductoryOffer } from "@/types/offer";

export const introductoryOffers = [
  {
    slug: "get-online",
    name: "Get Online",

    description:
      "Establish a professional online presence for your business.",

    targetAudience:
      "Small businesses and independent professionals.",

    price: 50000,
    currency: "NGN",
    billingType: "one-time",

    features: [
      "Single-page business website",
      "Industry-specific website template",
      "AI-assisted content generation",
      "Mobile-responsive design",
      "WhatsApp integration",
      "Customer enquiry form",
      "Basic on-page SEO",
      "SSL certificate",
    ],

    recommended: false,
    status: "coming-soon",
  },
  {
    slug: "business-pro",
    name: "Business Pro",

    description:
      "Build a stronger digital presence for your growing business.",

    targetAudience:
      "Established businesses looking to grow online.",

    price: 100000,
    currency: "NGN",
    billingType: "one-time",

    features: [
      "Everything in Get Online",
      "Up to five website pages",
      "Expanded template selection",
      "Services catalogue",
      "Customer testimonials section",
      "Content management dashboard",
      "Website analytics integration",
    ],

    recommended: true,
    status: "coming-soon",
  },
  {
    slug: "business-growth",
    name: "Business Growth",

    description:
      "Turn your website into a customer acquisition channel.",

    targetAudience:
      "Businesses focused on generating and managing leads.",

    price: 150000,
    currency: "NGN",
    billingType: "one-time",

    features: [
      "Everything in Business Pro",
      "Conversion-focused landing pages",
      "Lead capture system",
      "Lead management dashboard",
      "Automated enquiry acknowledgements",
      "Conversion tracking",
      "Lead notifications",
    ],

    recommended: false,
    status: "coming-soon",
  },
] as const satisfies readonly IntroductoryOffer[];