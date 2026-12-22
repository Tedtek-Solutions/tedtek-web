import type {
  WebsiteDraft,
} from "@/api/website-drafts/website-draft.contract";

import type {
  OnboardingEditInitialization,
} from "@/features/onboarding/types";

import {
  draftToPreviewRequest,
} from "./draft-to-preview-request";

export function draftToOnboarding(
  website: WebsiteDraft,
): OnboardingEditInitialization {
  const input = draftToPreviewRequest(website);

  return {
    mode: "edit",

    draft: {
      offerSlug: input.offerSlug,

      business: input.business,

      services: {
        services: input.services,
      },

      contact: input.contact,

      branding: input.branding,
    },
  };
}