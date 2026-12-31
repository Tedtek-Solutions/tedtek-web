import type {
  WebsiteEntitlement,
  WebsiteTier,
} from "@/api/entitlements/entitlement.contract";

export const websiteId = "draft-1";

export function createEntitlement(
  tier: WebsiteTier = "FREE",
): WebsiteEntitlement {
  const isPaid = tier !== "FREE";

  const isPro =
    tier === "BUSINESS_PRO" ||
    tier === "BUSINESS_GROWTH";

  const isGrowth =
    tier === "BUSINESS_GROWTH";

  return {
    websiteDraftId: websiteId,
    tier,
    isPaid,

    features: {
      maxPages: isGrowth ? 10 : isPro ? 5 : 1,

      canPublish: true,
      canEditWebsite: true,
      canUseTedtekSubdomain: true,
      canUseWhatsApp: true,

      canRemoveBranding: isPaid,
      canConnectCustomDomain: isPaid,
      canUseEnquiryForms: isPaid,
      canConfigureSeo: isPaid,

      canAccessAnalytics: isPro,
      canUsePremiumTemplates: isPro,
      canManageLeads: isGrowth,
    },
  };
}

export function createEntitlementResponse(
  tier: WebsiteTier = "FREE",
) {
  return {
    success: true as const,

    data: createEntitlement(tier),
  };
}