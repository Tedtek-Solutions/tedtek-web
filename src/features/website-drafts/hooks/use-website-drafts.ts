"use client";

import { useEffect, useState } from "react";

import {
  getWebsiteDrafts,
  WebsiteDraftApiError,
} from "@/api/website-drafts/website-draft.api";

import type {
  WebsiteDraftList,
} from "@/api/website-drafts/website-draft.contract";

const PAGE_SIZE = 12;

interface DraftRequest {
  page: number;
  revision: number;
}

type DraftListState =
  | {
      status: "loading";
    }
  | {
      status: "success";
      result: WebsiteDraftList;
    }
  | {
      status: "unauthorized";
    }
  | {
      status: "error";
      message: string;
    };

interface CompletedRequest {
  request: DraftRequest;
  state: DraftListState;
}

export function useWebsiteDrafts() {
  const [request, setRequest] =
    useState<DraftRequest>({
      page: 1,
      revision: 0,
    });

  const [completedRequest, setCompletedRequest] =
    useState<CompletedRequest | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadWebsites() {
      try {
        const result = await getWebsiteDrafts(
          {
            page: request.page,
            limit: PAGE_SIZE,
          },
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setCompletedRequest({
          request,

          state: {
            status: "success",
            result,
          },
        });
      } catch (error: unknown) {
        if (controller.signal.aborted) {
          return;
        }

        if (
          error instanceof WebsiteDraftApiError &&
          error.status === 401
        ) {
          setCompletedRequest({
            request,

            state: {
              status: "unauthorized",
            },
          });

          return;
        }

        setCompletedRequest({
          request,

          state: {
            status: "error",

            message:
              error instanceof WebsiteDraftApiError
                ? error.message
                : "Unable to retrieve your websites. Please try again.",
          },
        });
      }
    }

    void loadWebsites();

    return () => {
      controller.abort();
    };
  }, [request]);

  const state: DraftListState =
    completedRequest?.request === request
      ? completedRequest.state
      : { status: "loading" };

  const pagination =
    state.status === "success"
      ? state.result.meta
      : null;

  function goToPage(page: number): void {
    if (
      !Number.isInteger(page) ||
      page < 1 ||
      page > 10_000 ||
      page === request.page
    ) {
      return;
    }

    if (
      pagination &&
      page > pagination.totalPages
    ) {
      return;
    }

    setRequest((current) => ({
      page,

      revision: current.revision + 1,
    }));
  }

  function refresh(): void {
    setRequest((current) => ({
      ...current,

      revision: current.revision + 1,
    }));
  }

  return {
    websites:
      state.status === "success"
        ? state.result.data
        : [],

    pagination,

    page: request.page,

    status: state.status,

    error:
      state.status === "error"
        ? state.message
        : null,

    isLoading:
      state.status === "loading",

    isUnauthorized:
      state.status === "unauthorized",

    isEmpty:
      state.status === "success" &&
      state.result.meta.total === 0,

    goToPage,

    refresh,
  };
}