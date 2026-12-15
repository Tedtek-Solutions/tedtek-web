import { z } from "zod";

import { businessSchema } from "@/features/onboarding/schemas/business.schema";
import { contactSchema } from "@/features/onboarding/schemas/contact.schema";
import { brandingSchema } from "@/features/onboarding/schemas/branding.schema";

import {
  MAX_SERVICES,
  serviceSchema,
} from "@/features/onboarding/schemas/services.schema";

export const BUSINESS_MODERN_TEMPLATE = {
  id: "business-modern",
  version: "1.0.0",
} as const;

export const previewTemplateSchema = z.object({
  id: z.literal(BUSINESS_MODERN_TEMPLATE.id),
  version: z.literal(BUSINESS_MODERN_TEMPLATE.version),
});

const previewContactSchema = z
  .object({
    email: z.string().default(""),
    phone: z.string().default(""),
    whatsapp: z.string().default(""),
  })
  .strict()
  .pipe(contactSchema);

export const previewRequestSchema = z
  .object({
    template: previewTemplateSchema,

    offerSlug: z.literal("get-online"),

    business: businessSchema,

    contact: previewContactSchema,

    branding: brandingSchema,

    services: z
      .array(serviceSchema)
      .min(1)
      .max(MAX_SERVICES),
  })
  .strict();

export const previewDataSchema = z.object({
  template: previewTemplateSchema,

  offerSlug: z.literal("get-online"),

  html: z.string().trim().min(1),
});

export const previewResponseSchema = z.object({
  success: z.literal(true),

  message: z.string(),

  data: previewDataSchema,
});

export const previewErrorSchema = z.object({
  success: z.literal(false),

  message: z.string(),
});

export type PreviewTemplate = z.infer<
  typeof previewTemplateSchema
>;

export type PreviewRequest = z.infer<
  typeof previewRequestSchema
>;

export type PreviewData = z.infer<
  typeof previewDataSchema
>;

export type PreviewResponse = z.infer<
  typeof previewResponseSchema
>;

export type PreviewError = z.infer<
  typeof previewErrorSchema
>;