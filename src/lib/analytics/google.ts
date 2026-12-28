import { getAnalyticsConsent } from "./consent";
import { getApprovedCampaignQuery } from "./attribution";

const measurementId =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

type GoogleWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

const TRACKED_PAGES = new Set([
  "/",
  "/pricing",
  "/tools",
  "/tools/website-cost-calculator",
  "/get-started",
  "/login",
  "/register",
]);

type GoogleEvent =
  | "page_view"
  | "sign_up"
  | "onboarding_started"
  | "website_preview_generated"
  | "website_cost_calculator_used"
  | "website_cost_calculator_cta_clicked";

let initialized = false;

function getSafeReferrer(): string {
  if (typeof document === "undefined") return "";

  try {
    const referrer = new URL(document.referrer);

    if (
      referrer.protocol !== "https:" &&
      referrer.protocol !== "http:"
    ) {
      return "";
    }

    return referrer.origin;
  } catch {
    return "";
  }
}

export function isGoogleAnalyticsConfigured(): boolean {
  return (
    process.env.NODE_ENV === "production" &&
    Boolean(measurementId)
  );
}

export function disableGoogleAnalytics(): void {
  if (typeof window === "undefined" || !measurementId) {
    return;
  }

  Reflect.set(
    window,
    `ga-disable-${measurementId}`,
    true,
  );
}

export function captureGoogleEvent(
  name: GoogleEvent,
  pathname: string,
): void {
  if (
    typeof window === "undefined" ||
    !measurementId ||
    !isGoogleAnalyticsConfigured() ||
    getAnalyticsConsent() !== "accepted" ||
    !TRACKED_PAGES.has(pathname)
  ) {
    return;
  }

  try {
    const browser = window as GoogleWindow;

    const campaignQuery = getApprovedCampaignQuery(
      browser.location.search,
    );

    const pageLocation =
      `${browser.location.origin}${pathname}${campaignQuery}`;

    const pageReferrer = getSafeReferrer();

    Reflect.set(
      browser,
      `ga-disable-${measurementId}`,
      false,
    );

    if (!initialized) {
      const dataLayer = (browser.dataLayer ??= []);

      browser.gtag = function () {
        // eslint-disable-next-line prefer-rest-params
        dataLayer.push(arguments);
      };

      browser.gtag("consent", "default", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });

      browser.gtag("consent", "update", {
        analytics_storage: "granted",
      });

      browser.gtag("js", new Date());

      browser.gtag("config", measurementId, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: pageLocation,
        page_title: pathname,
        page_referrer: pageReferrer,
      });

      const script = document.createElement("script");

      script.async = true;
      script.src =
        `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;

      document.head.appendChild(script);

      initialized = true;
    }

    browser.gtag?.("set", {
      page_location: pageLocation,
      page_title: pathname,
      page_referrer: pageReferrer,
    });

    browser.gtag?.("event", name, {
      send_to: measurementId,
      page_location: pageLocation,
      page_title: pathname,
      page_referrer: pageReferrer,
    });
  } catch {
    // Analytics must never disrupt application functionality.
  }
}