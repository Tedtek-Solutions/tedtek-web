export type OfferSlug =
  | "get-online"
  | "business-pro"
  | "business-growth";

export type OfferStatus =
  | "coming-soon"
  | "available"
  | "unavailable";

export interface IntroductoryOffer {
  slug: OfferSlug;
  name: string;
  description: string;
  targetAudience: string;

  price: number;
  currency: "NGN";
  billingType: "one-time";

  features: readonly string[];

  recommended: boolean;
  status: OfferStatus;
}