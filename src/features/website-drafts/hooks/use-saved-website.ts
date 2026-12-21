"use client";

import { useEffect, useState } from "react";

import {
  getWebsiteDraft,
  WebsiteDraftApiError,
} from "@/api/website-drafts/website-draft.api";

import type {
  WebsiteDraft,
} from "@/api/website-drafts/website-draft.contract";

import {
  generateWebsitePreview,
} from "@/api/website-factory/preview.api";

import type {
  PreviewData,
} from "@/api/website-factory/preview.contract";

import {
  draftToPreviewRequest,
} from "../lib/draft-to-preview-request";

type SavedWebsiteState =
  | {
      status: "loading";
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
    }
  | {
      status: "ready";

      website: WebsiteDraft;

      preview: PreviewData | null;

      isGenerating: boolean;

      previewError: string | null;
    };

interface CompletedRequest {
  id: string;

  revision: number;

  state: SavedWebsiteState;
}

export function useSavedWebsite(
  id: string,
) {
  const [revision, setRevision] =
    useState(0);

  const [completed, setCompleted] =
    useState<CompletedRequest | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    function publish(
      state: SavedWebsiteState,
    ): void {
      if (controller.signal.aborted) {
        return;
      }

      setCompleted({
        id,
        revision,
        state,
      });
    }

    async function loadWebsite() {
      let website: WebsiteDraft;

      try {
        website = await getWebsiteDraft(
          id,
          controller.signal,
        );
      } catch (error: unknown) {
        if (controller.signal.aborted) {
          return;
        }

        if (
          error instanceof WebsiteDraftApiError
        ) {
          if (error.status === 401) {
            publish({
              status: "unauthorized",
            });

            return;
          }

          if (error.status === 404) {
            publish({
              status: "not-found",
            });

            return;
          }
        }

        publish({
          status: "error",

          message:
            error instanceof WebsiteDraftApiError
              ? error.message
              : "Unable to retrieve your website.",
        });

        return;
      }

      if (controller.signal.aborted) {
        return;
      }

      publish({
        status: "ready",

        website,

        preview: null,

        isGenerating: true,

        previewError: null,
      });

      try {
        const payload =
          draftToPreviewRequest(website);

        const preview =
          await generateWebsitePreview(
            payload,
            controller.signal,
          );

        publish({
          status: "ready",

          website,

          preview,

          isGenerating: false,

          previewError: null,
        });
      } catch {
        publish({
          status: "ready",

          website,

          preview: null,

          isGenerating: false,

          previewError:
            "Unable to generate your website preview. Please try again.",
        });
      }
    }

    void loadWebsite();

    return () => {
      controller.abort();
    };
  }, [id, revision]);

  const state: SavedWebsiteState =
    completed?.id === id &&
    completed.revision === revision
      ? completed.state
      : {
          status: "loading",
        };

  function refresh(): void {
    setRevision((current) => current + 1);
  }

  return {
    state,

    refresh,
  };
}