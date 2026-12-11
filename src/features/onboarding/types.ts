import type { BusinessInformation } from "./schemas/business.schema";
import type { PilotOfferSlug } from "./lib/preview-availability";

export type OnboardingStep =
  | "package"
  | "business"
  | "review";

export interface OnboardingDraft {
  offerSlug: PilotOfferSlug | null;
  business: BusinessInformation;
}

export interface OnboardingState {
  step: OnboardingStep;
  draft: OnboardingDraft;

  selectOffer: (slug: PilotOfferSlug) => void;

  continueFromPackage: () => void;

  saveBusiness: (business: BusinessInformation) => void;

  goBack: () => void;

  reset: () => void;
}