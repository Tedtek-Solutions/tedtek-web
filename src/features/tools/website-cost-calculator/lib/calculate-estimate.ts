import type {
  IntroductoryOffer,
  OfferSlug,
} from "@/types/offer";

import type {
  CalculatorInput,
  CalculatorResult,
} from "../types";

export function calculateEstimate(
  input: CalculatorInput,
  offers: readonly IntroductoryOffer[],
): CalculatorResult {
  if (input.needsOnlinePayments) {
    return {
      kind: "custom",
      reason:
        "Online payments and e-commerce require additional functionality outside our standard website packages.",
    };
  }

  if (input.pageCount === "more-than-five") {
    return {
      kind: "custom",
      reason:
        "Your website requires more standard pages than our introductory packages currently support.",
    };
  }

  let recommendedSlug: OfferSlug = "get-online";

  if (input.needsLeadManagement) {
    recommendedSlug = "business-growth";
  } else if (
    input.pageCount === "two-to-five" ||
    input.needsCms
  ) {
    recommendedSlug = "business-pro";
  }

  const offer = offers.find(
    (item) => item.slug === recommendedSlug,
  );

  if (!offer) {
    throw new Error(
      `Missing offer configuration: ${recommendedSlug}`,
    );
  }

  return {
    kind: "package",
    offer,
    estimatedCost: offer.price,
  };
}