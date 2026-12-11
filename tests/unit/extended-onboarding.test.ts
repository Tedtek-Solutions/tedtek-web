import { describe, expect, it } from "vitest";

import { createOnboardingStore } from "../../src/features/onboarding/store/onboarding.store";

import { getReadableTextColor } from "../../src/features/onboarding/lib/brand-colors";

const validBusiness = {
  name: "Acme Solutions",
  industry: "Professional Services",
  location: "Lagos, Nigeria",
  description:
    "Professional business consulting services for growing businesses.",
};

const validServices = {
  services: [
    {
      name: "Business Consulting",
      description: "Professional advisory services.",
    },
  ],
};

const validContact = {
  email: "",
  phone: "",
  whatsapp: "+2348012345678",
};

const validBranding = {
  primaryColor: "#2563eb",
  secondaryColor: "#0b1120",
};

function createStoreAtServicesStep() {
  const store = createOnboardingStore("get-online");

  store.getState().continueFromPackage();
  store.getState().saveBusiness(validBusiness);

  return store;
}

describe("Extended onboarding", () => {
  it("rejects empty services", () => {
    const store = createStoreAtServicesStep();

    store.getState().saveServices({
      services: [],
    });

    expect(store.getState().step).toBe("services");
  });

  it("rejects more than six services", () => {
    const store = createStoreAtServicesStep();

    store.getState().saveServices({
      services: Array.from(
        { length: 7 },
        () => validServices.services[0],
      ),
    });

    expect(store.getState().step).toBe("services");
  });

  it("saves services and advances to contact", () => {
    const store = createStoreAtServicesStep();

    store.getState().saveServices(validServices);

    expect(store.getState().step).toBe("contact");

    expect(store.getState().draft.services)
      .toEqual(validServices);
  });

  it("rejects missing contact information", () => {
    const store = createStoreAtServicesStep();

    store.getState().saveServices(validServices);

    store.getState().saveContact({
      email: "",
      phone: "",
      whatsapp: "",
    });

    expect(store.getState().step).toBe("contact");
  });

  it("accepts WhatsApp-only contact information", () => {
    const store = createStoreAtServicesStep();

    store.getState().saveServices(validServices);
    store.getState().saveContact(validContact);

    expect(store.getState().step).toBe("branding");
  });

  it("rejects invalid brand colours", () => {
    const store = createStoreAtServicesStep();

    store.getState().saveServices(validServices);
    store.getState().saveContact(validContact);

    store.getState().saveBranding({
      ...validBranding,
      primaryColor: "invalid",
    });

    expect(store.getState().step).toBe("branding");
  });

  it("completes the onboarding workflow", () => {
    const store = createStoreAtServicesStep();

    store.getState().saveServices(validServices);
    store.getState().saveContact(validContact);
    store.getState().saveBranding(validBranding);

    const { step, draft } = store.getState();

    expect(step).toBe("review");
    expect(draft.services).toEqual(validServices);
    expect(draft.contact).toEqual(validContact);
    expect(draft.branding).toEqual(validBranding);
  });

  it("preserves branding when navigating back", () => {
    const store = createStoreAtServicesStep();

    store.getState().saveServices(validServices);
    store.getState().saveContact(validContact);
    store.getState().saveBranding(validBranding);
    store.getState().goBack();

    expect(store.getState().step).toBe("branding");

    expect(store.getState().draft.branding)
      .toEqual(validBranding);
  });

  it("prevents skipping steps", () => {
    const store = createOnboardingStore("get-online");

    store.getState().saveBranding(validBranding);

    expect(store.getState().step).toBe("package");
  });
});

describe("Brand colours", () => {
  it("uses white text on black", () => {
    expect(getReadableTextColor("#000000"))
      .toBe("#ffffff");
  });

  it("uses black text on white", () => {
    expect(getReadableTextColor("#ffffff"))
      .toBe("#000000");
  });

  it("uses black text on yellow", () => {
    expect(getReadableTextColor("#facc15"))
      .toBe("#000000");
  });
});
