import { describe, expect, it } from "vitest";

import { createOnboardingStore } from "../../src/features/onboarding/store/onboarding.store";

import { businessSchema } from "../../src/features/onboarding/schemas/business.schema";

const validBusiness = {
  name: "Example Solutions",
  industry: "Professional Services",
  location: "Nigeria",
  description:
    "We provide professional consulting services to small and medium-sized businesses.",
};

describe("Onboarding workflow", () => {
  it("starts at the package selection step", () => {
    const store = createOnboardingStore();

    expect(store.getState().step).toBe("package");
    expect(store.getState().draft.offerSlug).toBeNull();
  });

  it("preselects Get Online from the URL", () => {
    const store = createOnboardingStore("get-online");

    expect(store.getState().draft.offerSlug)
      .toBe("get-online");
  });

  it("rejects unsupported packages", () => {
    const store = createOnboardingStore("business-pro");

    expect(store.getState().draft.offerSlug).toBeNull();
  });

  it("prevents progression without a package", () => {
    const store = createOnboardingStore();

    store.getState().continueFromPackage();

    expect(store.getState().step).toBe("package");
  });

  it("continues after selecting Get Online", () => {
    const store = createOnboardingStore();

    store.getState().selectOffer("get-online");
    store.getState().continueFromPackage();

    expect(store.getState().step).toBe("business");
  });

  it("rejects invalid business information", () => {
    const store = createOnboardingStore("get-online");

    store.getState().continueFromPackage();

    store.getState().saveBusiness({
      ...validBusiness,
      name: "",
    });

    expect(store.getState().step).toBe("business");
  });

  it("saves business information and advances", () => {
    const store = createOnboardingStore("get-online");

    store.getState().continueFromPackage();
    store.getState().saveBusiness(validBusiness);

    expect(store.getState().step).toBe("services");

    expect(store.getState().draft.business)
      .toEqual(validBusiness);
  });

  it("preserves submitted information when going back", () => {
    const store = createOnboardingStore("get-online");

    store.getState().continueFromPackage();
    store.getState().saveBusiness(validBusiness);
    store.getState().goBack();

    expect(store.getState().step).toBe("business");

    expect(store.getState().draft.business)
      .toEqual(validBusiness);
  });

  it("resets the onboarding draft", () => {
    const store = createOnboardingStore("get-online");

    store.getState().continueFromPackage();
    store.getState().saveBusiness(validBusiness);
    store.getState().reset();

    expect(store.getState().step).toBe("package");
    expect(store.getState().draft.offerSlug).toBeNull();
    expect(store.getState().draft.business.name).toBe("");
  });

  it("rejects a short business description", () => {
    const result = businessSchema.safeParse({
      ...validBusiness,
      description: "Too short",
    });

    expect(result.success).toBe(false);
  });
});