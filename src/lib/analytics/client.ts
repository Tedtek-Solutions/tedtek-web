import posthog from "posthog-js";

import { getAnalyticsConsent } from "./consent";

import {
  getCampaignProperties,
  clearCampaignAttribution,
} from "./attribution";

import {
  captureGoogleEvent,
  disableGoogleAnalytics,
} from "./google";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

let initialized = false;
let enabled = false;

const TRACKED_PAGES = new Set([
  "/",
  "/pricing",
  "/tools",
  "/tools/website-cost-calculator",
  "/get-started",
  "/login",
  "/register",
  "/dashboard",
]);

const SAFE_PROPERTIES = [
  "token",
  "distinct_id",
  "$device_id",
  "$session_id",
  "$window_id",
  "$insert_id",
  "$lib",
  "$lib_version",
  "$browser",
  "$os",
  "$device_type",
];

type CompletedOnboardingStep =
  | "business"
  | "services"
  | "contact"
  | "branding";

export type RegistrationSource =
  | "standalone"
  | "get-online";

type CalculatorRecommendation =
  | "get-online"
  | "business-pro"
  | "business-growth"
  | "custom";

type AnalyticsEvent =
  | {
      name: "onboarding_started";
    }
  | {
      name: "onboarding_step_completed";
      step: CompletedOnboardingStep;
    }
  | {
      name: "website_preview_requested";
    }
  | {
      name: "website_preview_generated"
        | "website_preview_failed";
      durationMs: number;
    }
  | {
      name: "customer_registered";
      source: RegistrationSource;
    }
  | {
      name: "website_draft_saved";
    }
  | {
      name: "website_cost_calculator_used";
    }
  | {
      name: "website_cost_calculator_cta_clicked";
      recommendation: CalculatorRecommendation;
    };

function isCompletedOnboardingStep(
  value: unknown,
): value is CompletedOnboardingStep {
  return (
    value === "business" ||
    value === "services" ||
    value === "contact" ||
    value === "branding"
  );
}

function isCalculatorRecommendation(
  value: unknown,
): value is CalculatorRecommendation {
  return (
    value === "get-online" ||
    value === "business-pro" ||
    value === "business-growth" ||
    value === "custom"
  );
}

export function isAnalyticsConfigured(): boolean {
  return Boolean(token && host);
}

export function enableAnalytics(): boolean {
  if (
    typeof window === "undefined" ||
    !token ||
    !host ||
    getAnalyticsConsent() !== "accepted"
  ) {
    return false;
  }

  if (enabled) return true;

  try {
    if (!initialized) {
      posthog.init(token, {
        api_host: host,
        defaults: "2026-08-30",

        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        capture_exceptions: false,
        capture_performance: false,

        disable_session_recording: true,
        disable_surveys: true,
        person_profiles: "never",

        opt_out_capturing_by_default: true,

        debug: process.env.NODE_ENV === "development",

        before_send: (event) => {
          if (
            !event ||
            getAnalyticsConsent() !== "accepted"
          ) {
            return null;
          }

          const safeProperties = Object.fromEntries(
            SAFE_PROPERTIES
              .filter(
                (key) => event.properties?.[key] !== undefined,
              )
              .map((key) => [key, event.properties?.[key]]),
          );

          const commonProperties = {
            ...safeProperties,
            ...getCampaignProperties(),
            $host: window.location.host,
            $process_person_profile: false,
          };

          if (event.event === "$pageview") {
            const page = event.properties?.page_path;

            if (
              typeof page !== "string" ||
              !TRACKED_PAGES.has(page)
            ) {
              return null;
            }

            return {
              ...event,
              properties: {
                ...commonProperties,
                page_path: page,
                $pathname: page,
                $current_url: `${window.location.origin}${page}`,
              },
            };
          }

          if (event.event === "customer_registered") {
            const source =
              event.properties?.registration_source;

            if (
              source !== "standalone" &&
              source !== "get-online"
            ) {
              return null;
            }

            const page =
              source === "get-online"
                ? "/get-started"
                : "/register";

            return {
              ...event,
              properties: {
                ...commonProperties,
                registration_source: source,
                page_path: page,
                $pathname: page,
                $current_url: `${window.location.origin}${page}`,
                ...(source === "get-online"
                  ? { offer_slug: "get-online" }
                  : {}),
              },
            };
          }

          if (
            event.event === "website_cost_calculator_used" ||
            event.event === "website_cost_calculator_cta_clicked"
          ) {
            const page = "/tools/website-cost-calculator";

            const calculatorProperties = {
              ...commonProperties,
              page_path: page,
              $pathname: page,
              $current_url: `${window.location.origin}${page}`,
            };

            if (
              event.event === "website_cost_calculator_used"
            ) {
              return {
                ...event,
                properties: calculatorProperties,
              };
            }

            const recommendation =
              event.properties?.recommendation;

            if (
              !isCalculatorRecommendation(recommendation)
            ) {
              return null;
            }

            return {
              ...event,
              properties: {
                ...calculatorProperties,
                recommendation,
              },
            };
          }

          if (event.properties?.offer_slug !== "get-online") {
            return null;
          }

          const onboardingProperties = {
            ...commonProperties,
            offer_slug: "get-online",
            page_path: "/get-started",
            $pathname: "/get-started",
            $current_url: `${window.location.origin}/get-started`,
          };

          if (
            event.event === "onboarding_started" ||
            event.event === "website_draft_saved"
          ) {
            return {
              ...event,
              properties: onboardingProperties,
            };
          }

          if (event.event === "onboarding_step_completed") {
            const step = event.properties?.step;

            if (!isCompletedOnboardingStep(step)) {
              return null;
            }

            return {
              ...event,
              properties: {
                ...onboardingProperties,
                step,
              },
            };
          }

          if (
            event.event === "website_preview_requested" ||
            event.event === "website_preview_generated" ||
            event.event === "website_preview_failed"
          ) {
            const previewProperties = {
              ...onboardingProperties,
              template_id: "business-modern",
              template_version: "1.0.0",
            };

            if (event.event === "website_preview_requested") {
              return {
                ...event,
                properties: previewProperties,
              };
            }

            const duration = event.properties?.duration_ms;

            if (
              typeof duration !== "number" ||
              !Number.isFinite(duration) ||
              duration < 0
            ) {
              return null;
            }

            return {
              ...event,
              properties: {
                ...previewProperties,
                duration_ms: duration,
              },
            };
          }

          return null;
        },
      });

      initialized = true;
    }

    posthog.opt_in_capturing({
      captureEventName: false,
    });

    enabled = true;

    return true;
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("PostHog initialization failed:", error);
    }

    return false;
  }
}

export function disableAnalytics(): void {
  enabled = false;

  disableGoogleAnalytics();

  clearCampaignAttribution();

  if (!initialized) return;

  try {
    posthog.opt_out_capturing();
  } catch {
    // Analytics must never interrupt application functionality.
  }
}

export function isAnalyticsEnabled(): boolean {
  return enabled && getAnalyticsConsent() === "accepted";
}

export function capturePageView(pathname: string): void {
  disableGoogleAnalytics();
  captureGoogleEvent("page_view", pathname);
  if (
    !isAnalyticsEnabled() ||
    !TRACKED_PAGES.has(pathname)
  ) {
    return;
  }

  try {
    posthog.capture("$pageview", {
      page_path: pathname,
    });
  } catch {
    // Analytics failures must not affect navigation.
  }
}

export function captureAnalyticsEvent(
  event: AnalyticsEvent,
): void {
  if (typeof window !== "undefined") {
    const pathname = window.location.pathname;

    switch (event.name) {
      case "customer_registered":
        captureGoogleEvent("sign_up", pathname);
        break;

      case "onboarding_started":
      case "website_preview_generated":
      case "website_cost_calculator_used":
      case "website_cost_calculator_cta_clicked":
        captureGoogleEvent(event.name, pathname);
        break;
    }
  }
  
  if (!isAnalyticsEnabled()) return;

  try {
    switch (event.name) {
      case "onboarding_started":
      case "website_preview_requested":
      case "website_draft_saved":
        posthog.capture(event.name, {
          offer_slug: "get-online",
        });
        break;

      case "onboarding_step_completed":
        posthog.capture(event.name, {
          offer_slug: "get-online",
          step: event.step,
        });
        break;

      case "website_preview_generated":
      case "website_preview_failed":
        posthog.capture(event.name, {
          offer_slug: "get-online",
          duration_ms: event.durationMs,
        });
        break;

      case "customer_registered":
        posthog.capture(event.name, {
          registration_source: event.source,
        });
        break;

      case "website_cost_calculator_used":
        posthog.capture(event.name);
        break;

      case "website_cost_calculator_cta_clicked":
        posthog.capture(event.name, {
          recommendation: event.recommendation,
        });
        break;
    }
  } catch {
    // Analytics must never interrupt application functionality.
  }
}