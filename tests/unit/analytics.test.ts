import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const sdk = vi.hoisted(() => ({
  init: vi.fn(),
  capture: vi.fn(),
  opt_in_capturing: vi.fn(),
  opt_out_capturing: vi.fn(),
}));

vi.mock("posthog-js", () => ({
  default: sdk,
}));

const CAMPAIGN_QUERY =
  "utm_source=instagram" +
  "&utm_medium=influencer" +
  "&utm_campaign=get-online-launch" +
  "&utm_content=creator-01";

const ATTRIBUTION_KEY =
  "tedtek:campaign-attribution:v1";

type TestCapture = {
  event: string;
  properties: Record<string, unknown>;
};

type BeforeSend = (
  event: TestCapture | null,
) => TestCapture | null;

async function loadAnalytics() {
  const consent = await import(
    "@/lib/analytics/consent"
  );

  const attribution = await import(
    "@/lib/analytics/attribution"
  );

  const client = await import(
    "@/lib/analytics/client"
  );

  return {
    consent,
    attribution,
    client,
  };
}

function getBeforeSend(): BeforeSend {
  const options = sdk.init.mock.calls[0]?.[1] as
    | { before_send: BeforeSend }
    | undefined;

  if (!options) {
    throw new Error("Analytics was not initialized.");
  }

  return options.before_send;
}

describe("Tedtek analytics", () => {
  let storage: Map<string, string>;

  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();

    vi.stubEnv(
      "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN",
      "phc_unit_test",
    );

    vi.stubEnv(
      "NEXT_PUBLIC_POSTHOG_HOST",
      "https://us.i.posthog.com",
    );

    storage = new Map<string, string>();

    const localStorageMock = {
      getItem: (key: string) =>
        storage.get(key) ?? null,

      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },

      removeItem: (key: string) => {
        storage.delete(key);
      },
    };

    vi.stubGlobal(
      "localStorage",
      localStorageMock,
    );

    vi.stubGlobal("window", {
      localStorage: localStorageMock,

      location: {
        origin: "http://localhost:3000",
        host: "localhost:3000",
      },

      dispatchEvent: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("does not initialize or store attribution before consent", async () => {
    const { client, attribution } =
      await loadAnalytics();

    attribution.rememberCampaignAttribution(
      CAMPAIGN_QUERY,
    );

    expect(client.enableAnalytics()).toBe(false);

    client.capturePageView("/");

    expect(sdk.init).not.toHaveBeenCalled();
    expect(sdk.capture).not.toHaveBeenCalled();

    expect(
      storage.has(ATTRIBUTION_KEY),
    ).toBe(false);
  });

  it("initializes analytics after consent", async () => {
    const { client, consent } =
      await loadAnalytics();

    consent.setAnalyticsConsent("accepted");

    expect(client.enableAnalytics()).toBe(true);

    expect(sdk.init).toHaveBeenCalledTimes(1);

    expect(
      sdk.opt_in_capturing,
    ).toHaveBeenCalledTimes(1);
  });

  it("captures only approved page paths", async () => {
    const { client, consent } =
      await loadAnalytics();

    consent.setAnalyticsConsent("accepted");
    client.enableAnalytics();

    client.capturePageView("/pricing");

    client.capturePageView(
      "/dashboard/websites/private-id",
    );

    expect(sdk.capture).toHaveBeenCalledTimes(1);

    expect(sdk.capture).toHaveBeenCalledWith(
      "$pageview",
      { page_path: "/pricing" },
    );
  });

  it("removes unapproved properties from captured events", async () => {
    const { client, consent } =
      await loadAnalytics();

    consent.setAnalyticsConsent("accepted");
    client.enableAnalytics();

    const beforeSend = getBeforeSend();

    const result = beforeSend({
      event: "$pageview",
      properties: {
        page_path: "/get-started",
        email: "customer@example.com",
        password: "private-password",
        business_name: "Private business",
        $current_url:
          "http://localhost:3000/get-started?secret=123",
      },
    });

    expect(result?.properties).not.toHaveProperty(
      "email",
    );

    expect(result?.properties).not.toHaveProperty(
      "password",
    );

    expect(result?.properties).not.toHaveProperty(
      "business_name",
    );

    expect(
      result?.properties.$current_url,
    ).toBe("http://localhost:3000/get-started");
  });

  it("attaches approved campaign attribution to conversion events", async () => {
    const { client, consent, attribution } =
      await loadAnalytics();

    consent.setAnalyticsConsent("accepted");

    attribution.rememberCampaignAttribution(
      CAMPAIGN_QUERY,
    );

    client.enableAnalytics();

    const beforeSend = getBeforeSend();

    const result = beforeSend({
      event: "website_draft_saved",
      properties: {
        offer_slug: "get-online",
      },
    });

    expect(result?.properties).toMatchObject({
      campaign_id: "get-online-instagram-creator-01",
      campaign_source: "instagram",
      campaign_medium: "influencer",
      campaign_content: "creator-01",
    });
  });

  it("rejects unregistered campaign identifiers", async () => {
    const { consent, attribution } =
      await loadAnalytics();

    consent.setAnalyticsConsent("accepted");

    attribution.rememberCampaignAttribution(
      CAMPAIGN_QUERY.replace(
        "creator-01",
        "unknown-creator",
      ),
    );

    expect(
      attribution.getCampaignProperties(),
    ).toEqual({});

    expect(
      storage.has(ATTRIBUTION_KEY),
    ).toBe(false);
  });

  it("ignores expired campaign attribution", async () => {
    const { consent, attribution } =
      await loadAnalytics();

    consent.setAnalyticsConsent("accepted");

    storage.set(
      ATTRIBUTION_KEY,
      JSON.stringify({
        campaignId:
          "get-online-instagram-creator-01",

        expiresAt: Date.now() - 1000,
      }),
    );

    expect(
      attribution.getCampaignProperties(),
    ).toEqual({});
  });

  it("rejects unknown events", async () => {
    const { client, consent } =
      await loadAnalytics();

    consent.setAnalyticsConsent("accepted");
    client.enableAnalytics();

    expect(
      getBeforeSend()({
        event: "unapproved_event",
        properties: {
          offer_slug: "get-online",
        },
      }),
    ).toBeNull();
  });

  it("stops tracking and clears attribution after consent withdrawal", async () => {
    const { client, consent, attribution } =
      await loadAnalytics();

    consent.setAnalyticsConsent("accepted");

    attribution.rememberCampaignAttribution(
      CAMPAIGN_QUERY,
    );

    client.enableAnalytics();

    consent.setAnalyticsConsent("declined");

    client.disableAnalytics();

    client.capturePageView("/");

    expect(
      client.isAnalyticsEnabled(),
    ).toBe(false);

    expect(
      sdk.opt_out_capturing,
    ).toHaveBeenCalledTimes(1);

    expect(sdk.capture).not.toHaveBeenCalled();

    expect(
      storage.has(ATTRIBUTION_KEY),
    ).toBe(false);
  });
});