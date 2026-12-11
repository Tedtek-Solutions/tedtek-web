"use client";

import { useState } from "react";
import { useStore } from "zustand";

import { createOnboardingStore } from "../store/onboarding.store";

export function useOnboarding(
  initialOffer: string | null,
) {
  const [store] = useState(() =>
    createOnboardingStore(initialOffer),
  );

  return useStore(store);
}