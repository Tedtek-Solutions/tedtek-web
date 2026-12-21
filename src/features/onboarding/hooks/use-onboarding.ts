"use client";

import { useState } from "react";
import { useStore } from "zustand";

import {
  createOnboardingStore,
} from "../store/onboarding.store";

import type {
  OnboardingInitialization,
} from "../types";

export function useOnboarding(
  initial: OnboardingInitialization,
) {
  const [store] = useState(() =>
    createOnboardingStore(initial),
  );

  return useStore(store);
}