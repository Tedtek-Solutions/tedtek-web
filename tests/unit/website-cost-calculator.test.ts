import { describe, expect, it } from "vitest";

import { calculateEstimate } from "../../src/features/tools/website-cost-calculator/lib/calculate-estimate";

import { introductoryOffers } from "../../src/content/offers/introductory-offers";

import type { CalculatorInput } from "../../src/features/tools/website-cost-calculator/types";

const defaultInput: CalculatorInput = {
  pageCount: "one",
  needsCms: false,
  needsLeadManagement: false,
  needsOnlinePayments: false,
};

describe("calculateEstimate", () => {
  it("recommends Get Online for a basic website", () => {
    const result = calculateEstimate(
      defaultInput,
      introductoryOffers,
    );

    expect(result).toMatchObject({
      kind: "package",
      offer: {
        slug: "get-online",
      },
      estimatedCost: 50000,
    });
  });

  it("recommends Business Pro for multiple pages", () => {
    const result = calculateEstimate(
      {
        ...defaultInput,
        pageCount: "two-to-five",
      },
      introductoryOffers,
    );

    expect(result).toMatchObject({
      kind: "package",
      offer: {
        slug: "business-pro",
      },
      estimatedCost: 100000,
    });
  });

  it("recommends Business Pro when CMS is required", () => {
    const result = calculateEstimate(
      {
        ...defaultInput,
        needsCms: true,
      },
      introductoryOffers,
    );

    expect(result).toMatchObject({
      offer: {
        slug: "business-pro",
      },
    });
  });

  it("recommends Business Growth for lead management", () => {
    const result = calculateEstimate(
      {
        ...defaultInput,
        needsCms: true,
        needsLeadManagement: true,
      },
      introductoryOffers,
    );

    expect(result).toMatchObject({
      kind: "package",
      offer: {
        slug: "business-growth",
      },
      estimatedCost: 150000,
    });
  });

  it("returns a custom quotation for larger websites", () => {
    const result = calculateEstimate(
      {
        ...defaultInput,
        pageCount: "more-than-five",
      },
      introductoryOffers,
    );

    expect(result.kind).toBe("custom");
  });

  it("returns a custom quotation for online payments", () => {
    const result = calculateEstimate(
      {
        ...defaultInput,
        needsOnlinePayments: true,
        needsLeadManagement: true,
      },
      introductoryOffers,
    );

    expect(result.kind).toBe("custom");
  });

  it("uses current catalogue pricing", () => {
    const updatedOffers = introductoryOffers.map(
      (offer) =>
        offer.slug === "get-online"
          ? { ...offer, price: 60000 }
          : offer,
    );

    const result = calculateEstimate(
      defaultInput,
      updatedOffers,
    );

    expect(result).toMatchObject({
      estimatedCost: 60000,
    });
  });

  it("detects a missing catalogue configuration", () => {
    expect(() =>
      calculateEstimate(defaultInput, []),
    ).toThrow("Missing offer configuration");
  });
});