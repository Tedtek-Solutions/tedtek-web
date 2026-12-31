"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  EntitlementApiError,
  getWebsiteEntitlement,
} from "@/api/entitlements/entitlement.api";

import type {
  WebsiteEntitlement,
} from "@/api/entitlements/entitlement.contract";

type EntitlementState =
  | {
      status: "loading";
    }
  | {
      status: "ready";
      entitlement: WebsiteEntitlement;
    }
  | {
      status: "unauthorized";
    }
  | {
      status: "not-found";
    }
  | {
      status: "error";
      message: string;
    };

interface EntitlementResult {
  websiteId: string;
  revision: number;
  state: EntitlementState;
}

export function useWebsiteEntitlement(
  websiteId: string,
) {
  const [revision, setRevision] = useState(0);

  const [result, setResult] =
    useState<EntitlementResult | null>(null);

  const refresh = useCallback(() => {
    setRevision((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const entitlement =
          await getWebsiteEntitlement(
            websiteId,
            controller.signal,
          );

        if (controller.signal.aborted) {
          return;
        }

        setResult({
          websiteId,
          revision,

          state: {
            status: "ready",
            entitlement,
          },
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        let state: EntitlementState;

        if (
          error instanceof EntitlementApiError &&
          error.status === 401
        ) {
          state = {
            status: "unauthorized",
          };
        } else if (
          error instanceof EntitlementApiError &&
          error.status === 404
        ) {
          state = {
            status: "not-found",
          };
        } else {
          state = {
            status: "error",

            message:
              "We couldn't load your website plan. Please try again.",
          };
        }

        setResult({
          websiteId,
          revision,
          state,
        });
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [websiteId, revision]);

  const state: EntitlementState =
    result?.websiteId === websiteId &&
    result.revision === revision
      ? result.state
      : { status: "loading" };

  return {
    state,
    refresh,
  };
}