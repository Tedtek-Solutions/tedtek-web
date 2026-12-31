import { getAnalyticsConsent } from "./consent";

const STORAGE_KEY = "tedtek:campaign-attribution:v1";

const ATTRIBUTION_TTL_MS =
  30 * 24 * 60 * 60 * 1000;

const CAMPAIGNS = [
  {
    id: "get-online-instagram-creator-01",
    source: "instagram",
    medium: "influencer",
    campaign: "get-online-launch",
    content: "creator-01",
    developmentOnly: false,
  },
  {
    id: "local-test",
    source: "test",
    medium: "test",
    campaign: "analytics-test",
    content: "local-test",
    developmentOnly: true,
  },
  {
    id: "google-business-profile",
    source: "google",
    medium: "organic",
    campaign: "gbp",
    content: "",
    developmentOnly: false,
  },
  {
    id: "free-website-footer",
    source: "customer-website",
    medium: "referral",
    campaign: "free-website",
    content: "footer-badge",
    developmentOnly: false,
  },
] as const;

interface StoredAttribution {
  campaignId: string;
  expiresAt: number;
}

let fallbackAttribution: StoredAttribution | null = null;

function availableCampaigns() {
  return CAMPAIGNS.filter(
    (campaign) =>
      !campaign.developmentOnly ||
      process.env.NODE_ENV === "development",
  );
}

function findApprovedCampaign(search: string) {
  const params = new URLSearchParams(search);

  const matches = (key: string, expected: string) => {
    const values = params.getAll(key);

    return expected === ""
      ? values.length === 0
      : values.length === 1 && values[0] === expected;
  };

  return availableCampaigns().find(
    (item) =>
      matches("utm_source", item.source) &&
      matches("utm_medium", item.medium) &&
      matches("utm_campaign", item.campaign) &&
      matches("utm_content", item.content),
  );
}

function validateAttribution(
  value: unknown,
): StoredAttribution | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Partial<StoredAttribution>;

  if (
    typeof record.campaignId !== "string" ||
    typeof record.expiresAt !== "number" ||
    !Number.isFinite(record.expiresAt) ||
    record.expiresAt <= Date.now() ||
    record.expiresAt > Date.now() + ATTRIBUTION_TTL_MS
  ) {
    return null;
  }

  const campaign = availableCampaigns().find(
    (item) => item.id === record.campaignId,
  );

  if (!campaign) return null;

  return {
    campaignId: campaign.id,
    expiresAt: record.expiresAt,
  };
}

function getStoredAttribution(): StoredAttribution | null {
  if (
    typeof window === "undefined" ||
    getAnalyticsConsent() !== "accepted"
  ) {
    return null;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);

    if (stored) {
      const attribution = validateAttribution(
        JSON.parse(stored),
      );

      if (attribution) {
        return attribution;
      }

      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage may be unavailable.
  }

  return validateAttribution(fallbackAttribution);
}

export function rememberCampaignAttribution(
  search: string,
): void {
  if (
    typeof window === "undefined" ||
    getAnalyticsConsent() !== "accepted" ||
    getStoredAttribution()
  ) {
    return;
  }

  const campaign = findApprovedCampaign(search);

  if (!campaign) return;

  const attribution: StoredAttribution = {
    campaignId: campaign.id,
    expiresAt: Date.now() + ATTRIBUTION_TTL_MS,
  };

  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(attribution),
    );

    fallbackAttribution = null;
  } catch {
    fallbackAttribution = attribution;
  }
}

export function getApprovedCampaignQuery(
  search: string,
): string {
  const campaign = findApprovedCampaign(search);

  if (!campaign) return "";

  const params = new URLSearchParams({
    utm_source: campaign.source,
    utm_medium: campaign.medium,
    utm_campaign: campaign.campaign,
  });

  if (campaign.content) {
    params.set("utm_content", campaign.content);
  }

  return `?${params.toString()}`;
}

export function getCampaignProperties() {
  const attribution = getStoredAttribution();

  if (!attribution) return {};

  const campaign = availableCampaigns().find(
    (item) => item.id === attribution.campaignId,
  );

  if (!campaign) return {};

  return {
    campaign_id: campaign.id,
    campaign_source: campaign.source,
    campaign_medium: campaign.medium,
    campaign_name: campaign.campaign,
    campaign_content: campaign.content,
  };
}

export function clearCampaignAttribution(): void {
  fallbackAttribution = null;

  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage may be unavailable.
  }
}