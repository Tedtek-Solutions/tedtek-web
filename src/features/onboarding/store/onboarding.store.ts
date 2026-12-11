import { createStore } from "zustand/vanilla";

import {
  canStartPreview,
  type PilotOfferSlug,
} from "../lib/preview-availability";

import { businessSchema } from "../schemas/business.schema";

import type {
  OnboardingDraft,
  OnboardingState,
} from "../types";

function createInitialDraft(
  offerSlug: PilotOfferSlug | null = null,
): OnboardingDraft {
  return {
    offerSlug,

    business: {
      name: "",
      industry: "",
      location: "",
      description: "",
    },
  };
}

export function createOnboardingStore(
  initialOffer: string | null = null,
) {
  const selectedOffer = canStartPreview(initialOffer)
    ? initialOffer
    : null;

  return createStore<OnboardingState>()((set, get) => ({
    step: "package",

    draft: createInitialDraft(selectedOffer),

    selectOffer: (offerSlug) => {
      if (!canStartPreview(offerSlug)) return;

      set((state) => ({
        draft: {
          ...state.draft,
          offerSlug,
        },
      }));
    },

    continueFromPackage: () => {
      const { draft } = get();

      if (!canStartPreview(draft.offerSlug)) return;

      set({ step: "business" });
    },

    saveBusiness: (business) => {
      const { draft, step } = get();

      if (
        step !== "business" ||
        !canStartPreview(draft.offerSlug)
      ) {
        return;
      }

      const result = businessSchema.safeParse(business);

      if (!result.success) return;

      set((state) => ({
        step: "review",

        draft: {
          ...state.draft,
          business: result.data,
        },
      }));
    },

    goBack: () => {
      const { step } = get();

      if (step === "review") {
        set({ step: "business" });
      } else if (step === "business") {
        set({ step: "package" });
      }
    },

    reset: () => {
      set({
        step: "package",
        draft: createInitialDraft(),
      });
    },
  }));
}