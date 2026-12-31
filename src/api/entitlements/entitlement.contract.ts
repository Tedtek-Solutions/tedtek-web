import { z } from "zod";

import {
  websiteDraftIdSchema,
} from "@/api/website-drafts/website-draft-id";

export const websiteTierSchema = z.enum([
  "FREE",
  "GET_ONLINE",
  "BUSINESS_PRO",
  "BUSINESS_GROWTH",
]);

export const websiteFeaturesSchema = z.object({
  maxPages: z.number().int().positive(),

  canPublish: z.boolean(),

  canEditWebsite: z.boolean(),

  canUseTedtekSubdomain: z.boolean(),

  canUseWhatsApp: z.boolean(),

  canRemoveBranding: z.boolean(),

  canConnectCustomDomain: z.boolean(),

  canUseEnquiryForms: z.boolean(),

  canConfigureSeo: z.boolean(),

  canAccessAnalytics: z.boolean(),

  canUsePremiumTemplates: z.boolean(),

  canManageLeads: z.boolean(),
});

export const websiteEntitlementSchema = z
  .object({
    websiteDraftId: websiteDraftIdSchema,

    tier: websiteTierSchema,

    isPaid: z.boolean(),

    features: websiteFeaturesSchema,
  })
  .refine(
    (value) =>
      value.isPaid === (value.tier !== "FREE"),
    {
      message: "Inconsistent website entitlement.",
    },
  );

export const entitlementResponseSchema = z.object({
  success: z.literal(true),

  data: websiteEntitlementSchema,
});

export type WebsiteTier = z.infer<
  typeof websiteTierSchema
>;

export type WebsiteFeatures = z.infer<
  typeof websiteFeaturesSchema
>;

export type WebsiteEntitlement = z.infer<
  typeof websiteEntitlementSchema
>;

export type EntitlementResponse = z.infer<
  typeof entitlementResponseSchema
>;