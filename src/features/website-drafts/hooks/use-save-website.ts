"use client";

import { useRef, useState } from "react";

import {
  saveWebsiteDraft,
  WebsiteDraftApiError,
} from "@/api/website-drafts/website-draft.api";

import type {
  SaveWebsiteDraftInput,
  WebsiteDraft,
} from "@/api/website-drafts/website-draft.contract";

import {
  useAuth,
} from "@/features/auth/hooks/use-auth";

import { captureAnalyticsEvent } from "@/lib/analytics/client";

type AuthMode = "login" | "register";

export function useSaveWebsite(
  input: SaveWebsiteDraftInput | null,
) {
  const {
    customer,
    isAuthenticated,
    isBusy: isAuthBusy,
    refreshSession,
    clearError,
  } = useAuth();

  const [authMode, setAuthMode] =
    useState<AuthMode | null>(null);

  const [savedWebsite, setSavedWebsite] =
    useState<WebsiteDraft | null>(null);

  const [isSaving, setIsSaving] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const savingRef = useRef(false);

  async function persistWebsite(): Promise<void> {
    if (
      !input ||
      savingRef.current ||
      savedWebsite
    ) {
      return;
    }

    savingRef.current = true;

    setIsSaving(true);
    setError(null);
    setAuthMode(null);

    try {
      const website = await saveWebsiteDraft(
        input,
      );

      setSavedWebsite(website);
      captureAnalyticsEvent({
        name: "website_draft_saved",
      });
    } catch (error: unknown) {
      if (
        error instanceof WebsiteDraftApiError &&
        error.status === 401
      ) {
        await refreshSession();

        setError(
          "Your session could not be verified. Please sign in and try again.",
        );

        setAuthMode("login");

        return;
      }

      setError(
        error instanceof WebsiteDraftApiError
          ? error.message
          : "Unable to save your website. Please try again.",
      );
    } finally {
      savingRef.current = false;

      setIsSaving(false);
    }
  }

  async function requestSave(): Promise<void> {
    if (
      !input ||
      savingRef.current ||
      savedWebsite ||
      isAuthBusy
    ) {
      return;
    }

    setError(null);

    if (!isAuthenticated) {
      clearError();

      setAuthMode("register");

      return;
    }

    await persistWebsite();
  }

  function onAuthenticated(): void {
    void persistWebsite();
  }

  function changeAuthMode(
    mode: AuthMode,
  ): void {
    if (savingRef.current || isAuthBusy) {
      return;
    }

    clearError();
    setAuthMode(mode);
  }

  function cancelAuthentication(): void {
    if (savingRef.current || isAuthBusy) {
      return;
    }

    clearError();
    setAuthMode(null);
  }

  function resetSaveState(): void {
    if (savingRef.current) return;

    setAuthMode(null);
    setSavedWebsite(null);
    setError(null);
  }

  return {
    customer,

    authMode,

    savedWebsite,

    isSaving,

    isAuthBusy,

    error,

    isSaved: savedWebsite !== null,

    isAuthenticating: authMode !== null,

    requestSave,

    onAuthenticated,

    changeAuthMode,

    cancelAuthentication,

    resetSaveState,
  };
}