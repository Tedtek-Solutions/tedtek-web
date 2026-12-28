"use client";

import { useRef, useState } from "react";

import { introductoryOffers } from "@/content/offers/introductory-offers";
import {
  captureAnalyticsEvent,
  isAnalyticsEnabled,
} from "@/lib/analytics/client";

import { calculateEstimate } from "../lib/calculate-estimate";

import type { CalculatorInput } from "../types";

const initialInput: CalculatorInput = {
  pageCount: "one",
  needsCms: false,
  needsLeadManagement: false,
  needsOnlinePayments: false,
};

export function useWebsiteCalculator() {
  const [input, setInput] =
    useState<CalculatorInput>(initialInput);

  const hasTrackedUsage = useRef(false);

  function updateInput<K extends keyof CalculatorInput>(
    key: K,
    value: CalculatorInput[K],
  ) {
    if (input[key] === value) return;

    if (
      !hasTrackedUsage.current &&
      isAnalyticsEnabled()
    ) {
      hasTrackedUsage.current = true;

      captureAnalyticsEvent({
        name: "website_cost_calculator_used",
      });
    }

    setInput((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function reset() {
    setInput(initialInput);
  }

  const result = calculateEstimate(
    input,
    introductoryOffers,
  );

  return {
    input,
    result,
    updateInput,
    reset,
  };
}