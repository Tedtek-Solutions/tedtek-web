import { createStore } from "zustand/vanilla";

import {
  canStartPreview,
  type PilotOfferSlug,
} from "../lib/preview-availability";

import { getPreviousStep } from "../lib/onboarding-steps";

import { businessSchema } from "../schemas/business.schema";
import { servicesSchema } from "../schemas/services.schema";
import { contactSchema } from "../schemas/contact.schema";

import {
  brandingSchema,
  defaultBranding,
} from "../schemas/branding.schema";

import type {
  OnboardingDraft,
  OnboardingState,
  OnboardingInitialization,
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

    services: {
      services: [
        {
          name: "",
          description: "",
        },
      ],
    },

    contact: {
      email: "",
      phone: "",
      whatsapp: "",
    },

    branding: {
      ...defaultBranding,
    },
  };
}

export function createOnboardingStore(
  initial: OnboardingInitialization = null,
) {
  const isEditing =
    typeof initial === "object" &&
    initial !== null &&
    initial.mode === "edit";

  const originalDraft = isEditing
    ? structuredClone(initial.draft)
    : null;

  const selectedOffer =
    typeof initial === "string" &&
    canStartPreview(initial)
      ? initial
      : null;

  return createStore<OnboardingState>()((set, get) => ({
    step: isEditing ? "business" : "package",

    draft: originalDraft
      ? structuredClone(originalDraft)
      : createInitialDraft(selectedOffer),

    selectOffer: (offerSlug) => {
      if (
        isEditing ||
        get().step !== "package" ||
        !canStartPreview(offerSlug)
      ) {
        return;
      }

      set((state) => ({
        draft: {
          ...state.draft,
          offerSlug,
        },
      }));
    },

    continueFromPackage: () => {
      const { draft, step } = get();

      if (
        isEditing ||
        step !== "package" ||
        !canStartPreview(draft.offerSlug)
      ) {
        return;
      }

      set({ step: "business" });
    },

    saveBusiness: (business) => {
      if (get().step !== "business") return;

      const result =
        businessSchema.safeParse(business);

      if (!result.success) return;

      set((state) => ({
        step: "services",

        draft: {
          ...state.draft,
          business: result.data,
        },
      }));
    },

    saveServices: (services) => {
      if (get().step !== "services") return;

      const result =
        servicesSchema.safeParse(services);

      if (!result.success) return;

      set((state) => ({
        step: "contact",

        draft: {
          ...state.draft,
          services: result.data,
        },
      }));
    },

    saveContact: (contact) => {
      if (get().step !== "contact") return;

      const result =
        contactSchema.safeParse(contact);

      if (!result.success) return;

      set((state) => ({
        step: "branding",

        draft: {
          ...state.draft,
          contact: result.data,
        },
      }));
    },

    saveBranding: (branding) => {
      if (get().step !== "branding") return;

      const result =
        brandingSchema.safeParse(branding);

      if (!result.success) return;

      set((state) => ({
        step: "review",

        draft: {
          ...state.draft,
          branding: result.data,
        },
      }));
    },

    goBack: () => {
      const { step } = get();

      if (isEditing && step === "business") {
        return;
      }

      set({
        step: getPreviousStep(step),
      });
    },

    reset: () => {
      if (originalDraft) {
        set({
          step: "business",

          draft: structuredClone(originalDraft),
        });

        return;
      }

      set({
        step: "package",

        draft: createInitialDraft(),
      });
    },
  }));
}