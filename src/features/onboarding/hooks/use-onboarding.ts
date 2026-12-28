"use client";

import { useEffect, useState } from "react";
import { useStore } from "zustand";

import { captureAnalyticsEvent } from "@/lib/analytics/client";

import { createOnboardingStore } from "../store/onboarding.store";

import type { OnboardingInitialization } from "../types";

export function useOnboarding(
  initial: OnboardingInitialization,
) {
  const [store] = useState(() =>
    createOnboardingStore(initial),
  );

  const isEditing =
    typeof initial === "object" &&
    initial !== null &&
    initial.mode === "edit";

  useEffect(() => {
    if (isEditing) return;

    return store.subscribe((current, previous) => {
      if (current.draft.offerSlug !== "get-online") {
        return;
      }

      if (
        previous.step === "package" &&
        current.step === "business"
      ) {
        captureAnalyticsEvent({
          name: "onboarding_started",
        });

        return;
      }

      if (
        previous.step === "business" &&
        current.step === "services"
      ) {
        captureAnalyticsEvent({
          name: "onboarding_step_completed",
          step: "business",
        });
      }

      if (
        previous.step === "services" &&
        current.step === "contact"
      ) {
        captureAnalyticsEvent({
          name: "onboarding_step_completed",
          step: "services",
        });
      }

      if (
        previous.step === "contact" &&
        current.step === "branding"
      ) {
        captureAnalyticsEvent({
          name: "onboarding_step_completed",
          step: "contact",
        });
      }

      if (
        previous.step === "branding" &&
        current.step === "review"
      ) {
        captureAnalyticsEvent({
          name: "onboarding_step_completed",
          step: "branding",
        });
      }
    });
  }, [store, isEditing]);

  return useStore(store);
}