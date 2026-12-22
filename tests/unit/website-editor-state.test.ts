import {
  describe,
  expect,
  it,
} from "vitest";

import {
  websiteDraftSchema,
} from "@/api/website-drafts/website-draft.contract";

import {
  createOnboardingStore,
} from "@/features/onboarding/store/onboarding.store";

import {
  draftToOnboarding,
} from "@/features/website-drafts/lib/draft-to-onboarding";

import {
  validWebsiteDraft,
} from "../fixtures/website-draft.fixture";

function createSavedWebsite() {
  return websiteDraftSchema.parse(
    validWebsiteDraft,
  );
}

function createEditorStore() {
  const website = createSavedWebsite();

  return createOnboardingStore(
    draftToOnboarding(website),
  );
}

describe("Website editor state", () => {
  it("maps a saved website into onboarding information", () => {
    const website = createSavedWebsite();

    const initialization =
      draftToOnboarding(website);

    expect(initialization).toEqual({
      mode: "edit",

      draft: {
        offerSlug: website.offerSlug,

        business: website.websiteInput.business,

        services: {
          services: website.websiteInput.services,
        },

        contact: website.websiteInput.contact,

        branding: website.websiteInput.branding,
      },
    });
  });

  it("starts editing at the business step", () => {
    const store = createEditorStore();

    expect(store.getState().step)
      .toBe("business");
  });

  it("prepopulates all questionnaire fields", () => {
    const website = createSavedWebsite();

    const store = createOnboardingStore(
      draftToOnboarding(website),
    );

    const { draft } = store.getState();

    expect(draft.business)
      .toEqual(website.websiteInput.business);

    expect(draft.services.services)
      .toEqual(website.websiteInput.services);

    expect(draft.contact)
      .toEqual(website.websiteInput.contact);

    expect(draft.branding)
      .toEqual(website.websiteInput.branding);

    expect(draft.offerSlug)
      .toBe(website.offerSlug);
  });

  it("prevents navigating back into package selection", () => {
    const store = createEditorStore();

    store.getState().goBack();

    expect(store.getState().step)
      .toBe("business");

    expect(store.getState().draft.offerSlug)
      .toBe("get-online");
  });

  it("updates business information without losing existing fields", () => {
    const website = createSavedWebsite();

    const store = createOnboardingStore(
      draftToOnboarding(website),
    );

    const updatedBusiness = {
      ...website.websiteInput.business,

      name: "Acme Digital Solutions",
    };

    store.getState().saveBusiness(
      updatedBusiness,
    );

    const { draft, step } = store.getState();

    expect(step).toBe("services");

    expect(draft.business)
      .toEqual(updatedBusiness);

    expect(draft.services.services)
      .toEqual(website.websiteInput.services);

    expect(draft.contact)
      .toEqual(website.websiteInput.contact);

    expect(draft.branding)
      .toEqual(website.websiteInput.branding);
  });

  it("validates edited business information", () => {
    const store = createEditorStore();

    const { business } =
      store.getState().draft;

    store.getState().saveBusiness({
      ...business,
      name: "",
    });

    expect(store.getState().step)
      .toBe("business");

    expect(store.getState().draft.business)
      .toEqual(business);
  });

  it("completes the existing questionnaire workflow in editing mode", () => {
    const store = createEditorStore();

    const { draft } = store.getState();

    store.getState().saveBusiness({
      ...draft.business,

      name: "Acme Digital Solutions",
    });

    store.getState().saveServices(
      draft.services,
    );

    store.getState().saveContact(
      draft.contact,
    );

    store.getState().saveBranding({
      ...draft.branding,

      primaryColor: "#16a34a",
    });

    const result = store.getState();

    expect(result.step).toBe("review");

    expect(result.draft.business.name)
      .toBe("Acme Digital Solutions");

    expect(result.draft.branding.primaryColor)
      .toBe("#16a34a");
  });

  it("restores the original saved information when reset", () => {
    const website = createSavedWebsite();

    const store = createOnboardingStore(
      draftToOnboarding(website),
    );

    store.getState().saveBusiness({
      ...website.websiteInput.business,

      name: "Modified Business",
    });

    store.getState().reset();

    expect(store.getState().step)
      .toBe("business");

    expect(store.getState().draft)
      .toEqual(
        draftToOnboarding(website).draft,
      );
  });

  it("isolates editor store instances", () => {
    const firstStore = createEditorStore();

    const secondStore = createEditorStore();

    firstStore.getState().saveBusiness({
      ...firstStore.getState().draft.business,

      name: "Different Business",
    });

    expect(
      secondStore.getState().draft.business.name,
    ).toBe(
      validWebsiteDraft.websiteInput.business.name,
    );

    expect(secondStore.getState().step)
      .toBe("business");
  });

  it("does not mutate the original saved website", () => {
    const website = createSavedWebsite();

    const snapshot = structuredClone(website);

    const store = createOnboardingStore(
      draftToOnboarding(website),
    );

    store.getState().saveBusiness({
      ...website.websiteInput.business,

      name: "Modified Business",
    });

    expect(website).toEqual(snapshot);
  });

  it("preserves the original new website onboarding behaviour", () => {
    const store =
      createOnboardingStore("get-online");

    expect(store.getState().step)
      .toBe("package");

    expect(store.getState().draft.offerSlug)
      .toBe("get-online");

    expect(store.getState().draft.business.name)
      .toBe("");

    store.getState().continueFromPackage();

    expect(store.getState().step)
      .toBe("business");
  });
});