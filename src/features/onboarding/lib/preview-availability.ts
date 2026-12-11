export const pilotOfferSlug = "get-online" as const;

export type PilotOfferSlug = typeof pilotOfferSlug;

export function canStartPreview(
  slug: string | null,
): slug is PilotOfferSlug {
  return slug === pilotOfferSlug;
}