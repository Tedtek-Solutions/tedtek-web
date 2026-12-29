"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  usePathname,
  useSearchParams,
} from "next/navigation";

import {
  capturePageView,
  disableAnalytics,
  enableAnalytics,
  isAnalyticsConfigured,
} from "@/lib/analytics/client";

import {
  getAnalyticsConsent,
  getServerConsent,
  setAnalyticsConsent,
  subscribeToConsent,
} from "@/lib/analytics/consent";

import {
  rememberCampaignAttribution,
} from "@/lib/analytics/attribution";

const SENSITIVE_AUTH_PAGES = new Set([
  "/verify-email",
  "/forgot-password",
  "/reset-password",
]);



export function AnalyticsConsent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isSensitivePage =
    SENSITIVE_AUTH_PAGES.has(pathname);

  const consent = useSyncExternalStore(
    subscribeToConsent,
    getAnalyticsConsent,
    getServerConsent,
  );

  const [open, setOpen] = useState(false);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (isSensitivePage) {
      lastPath.current = null;
      return;
    }

    if (consent === "loading") return;

    if (consent !== "accepted") {
      disableAnalytics();
      lastPath.current = null;
      return;
    }

    if (!pathname || !isAnalyticsConfigured()) {
      return;
    }

    rememberCampaignAttribution(
      searchParams?.toString() ?? "",
    );

    if (!enableAnalytics()) return;

    if (lastPath.current === pathname) return;

    lastPath.current = pathname;

    capturePageView(pathname);
  }, [consent, pathname, searchParams, isSensitivePage]);

  function choose(value: "accepted" | "declined") {
    setAnalyticsConsent(value);

    if (value === "declined") {
      disableAnalytics();
    }

    setOpen(false);
  }

  if (
    isSensitivePage ||
    consent === "loading" ||
    !isAnalyticsConfigured()
  ) {
    return null;
  }

  if (consent !== "pending" && !open) {
    return (
      <button
        type="button"
        className="fixed bottom-4 left-4 z-40 rounded-lg border bg-background px-3 py-2 text-xs shadow-sm"
        onClick={() => setOpen(true)}
      >
        Analytics preferences
      </button>
    );
  }

  return (
    <section
      aria-label="Analytics preferences"
      className="fixed inset-x-4 bottom-4 z-50 max-w-lg rounded-xl border bg-background p-5 shadow-lg"
    >
      <h2 className="font-semibold">
        Analytics preferences
      </h2>

      <p className="mt-2 text-sm text-muted-foreground">
        We use optional analytics to understand how visitors
        use our website and improve our services. You can
        change your preference at any time.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => choose("declined")}
          className="flex-1 rounded-md border px-4 py-2 text-sm font-medium"
        >
          Decline
        </button>

        <button
          type="button"
          onClick={() => choose("accepted")}
          className="flex-1 rounded-md border px-4 py-2 text-sm font-medium"
        >
          Accept analytics
        </button>
      </div>
    </section>
  );
}