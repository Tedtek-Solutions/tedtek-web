import type { BusinessInformation } from "./schemas/business.schema";
import type { ServicesInformation } from "./schemas/services.schema";
import type { ContactInformation } from "./schemas/contact.schema";
import type { BrandingInformation } from "./schemas/branding.schema";
import type { PilotOfferSlug } from "./lib/preview-availability";

export type OnboardingStep =
  | "package"
  | "business"
  | "services"
  | "contact"
  | "branding"
  | "review";

export interface OnboardingDraft {
  offerSlug: PilotOfferSlug | null;
  business: BusinessInformation;
  services: ServicesInformation;
  contact: ContactInformation;
  branding: BrandingInformation;
}

export interface EditableOnboardingDraft
  extends OnboardingDraft {
  offerSlug: PilotOfferSlug;
}

export interface OnboardingEditInitialization {
  mode: "edit";
  draft: EditableOnboardingDraft;
}

export type OnboardingInitialization =
  | string
  | null
  | OnboardingEditInitialization;

export interface OnboardingState {
  step: OnboardingStep;
  draft: OnboardingDraft;

  selectOffer: (slug: PilotOfferSlug) => void;
  continueFromPackage: () => void;

  saveBusiness: (business: BusinessInformation) => void;
  saveServices: (services: ServicesInformation) => void;
  saveContact: (contact: ContactInformation) => void;
  saveBranding: (branding: BrandingInformation) => void;

  goBack: () => void;
  reset: () => void;
}