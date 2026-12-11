import type { IntroductoryOffer } from "@/types/offer";

export type PageCount = "one" | "two-to-five" | "more-than-five";

export interface CalculatorInput {
  pageCount: PageCount;
  needsCms: boolean;
  needsLeadManagement: boolean;
  needsOnlinePayments: boolean;
}

export type CalculatorResult =
  | {
      kind: "package";
      offer: IntroductoryOffer;
      estimatedCost: number;
    }
  | {
      kind: "custom";
      reason: string;
    };