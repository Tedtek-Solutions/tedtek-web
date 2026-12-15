import {
  BUSINESS_MODERN_TEMPLATE,
  type PreviewRequest,
  type PreviewResponse,
} from "@/api/website-factory/preview.contract";

export const validPreviewRequest: PreviewRequest = {
  template: BUSINESS_MODERN_TEMPLATE,

  offerSlug: "get-online",

  business: {
    name: "Acme Solutions",
    industry: "Professional Services",
    location: "Lagos, Nigeria",
    description:
      "Professional consulting and technology solutions for growing businesses.",
  },

  contact: {
    email: "hello@example.com",
    phone: "",
    whatsapp: "+2348012345678",
  },

  branding: {
    primaryColor: "#2563eb",
    secondaryColor: "#0b1120",
  },

  services: [
    {
      name: "Business Consulting",
      description:
        "Professional advisory services for growing businesses.",
    },
  ],
};

export const validPreviewResponse: PreviewResponse = {
  success: true,

  message: "Website preview generated successfully.",

  data: {
    template: BUSINESS_MODERN_TEMPLATE,
    offerSlug: "get-online",
    html: "<!DOCTYPE html><html><body><h1>Acme Solutions</h1></body></html>",
  },
};