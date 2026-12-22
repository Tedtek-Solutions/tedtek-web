"use client";

import { useRouter } from "next/navigation";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  updateWebsiteDraft,
  WebsiteDraftApiError,
} from "@/api/website-drafts/website-draft.api";

import type {
  WebsiteDraft,
  SaveWebsiteDraftInput,
} from "@/api/website-drafts/website-draft.contract";

import {
  previewRequestSchema,
  type PreviewData,
} from "@/api/website-factory/preview.contract";

import {
  generateWebsitePreview,
} from "@/api/website-factory/preview.api";

import {
  useOnboarding,
} from "@/features/onboarding/hooks/use-onboarding";

import {
  draftToOnboarding,
} from "../lib/draft-to-onboarding";

interface GeneratedWebsite {
  preview: PreviewData;
  request: SaveWebsiteDraftInput;
}

type EditorOperation =
  | "generating"
  | "saving"
  | null;

export function useWebsiteEditor(
  website: WebsiteDraft,
) {
  const router = useRouter();

  const [initialization] = useState(
    () => draftToOnboarding(website),
  );

  const onboarding =
    useOnboarding(initialization);

  const [generated, setGenerated] =
    useState<GeneratedWebsite | null>(null);

  const [operation, setOperation] =
    useState<EditorOperation>(null);

  const [error, setError] =
    useState<string | null>(null);

  const operationRef =
    useRef<EditorOperation>(null);

  const controllerRef =
    useRef<AbortController | null>(null);

  const mountedRef = useRef(true);

  const websitePath =
    `/dashboard/websites/${encodeURIComponent(website.id)}`;

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      controllerRef.current?.abort();
    };
  }, []);

  function beginOperation(
    next: Exclude<EditorOperation, null>,
  ): boolean {
    if (operationRef.current) {
      return false;
    }

    operationRef.current = next;

    setOperation(next);

    setError(null);

    return true;
  }

  function finishOperation(): void {
    operationRef.current = null;

    if (mountedRef.current) {
      setOperation(null);
    }
  }

  function cancelEditing(): void {
    if (operationRef.current) return;

    const confirmed = window.confirm(
      "Leave the editor? Unsaved changes will be discarded.",
    );

    if (confirmed) {
      router.replace(websitePath);
    }
  }

  function goBack(): void {
    if (operationRef.current) return;

    if (onboarding.step === "business") {
      cancelEditing();

      return;
    }

    setGenerated(null);

    setError(null);

    onboarding.goBack();
  }

  async function generate(): Promise<void> {
    if (
      onboarding.step !== "review" ||
      operationRef.current
    ) {
      return;
    }

    const { draft } = onboarding;

    const result = previewRequestSchema.safeParse({
      template: {
        id: website.templateId,

        version: website.templateVersion,
      },

      offerSlug: website.offerSlug,

      business: draft.business,

      services: draft.services.services,

      contact: draft.contact,

      branding: draft.branding,
    });

    if (!result.success) {
      setGenerated(null);

      setError(
        "Please review your website information.",
      );

      return;
    }

    if (!beginOperation("generating")) {
      return;
    }

    setGenerated(null);

    const controller = new AbortController();

    controllerRef.current = controller;

    try {
      const preview =
        await generateWebsitePreview(
          result.data,
          controller.signal,
        );

      if (
        mountedRef.current &&
        !controller.signal.aborted
      ) {
        setGenerated({
          preview,

          request: result.data,
        });
      }
    } catch (error: unknown) {
      if (
        !mountedRef.current ||
        controller.signal.aborted
      ) {
        return;
      }

      setError(
        error instanceof Error
          ? error.message
          : "Unable to generate your website preview.",
      );
    } finally {
      controllerRef.current = null;

      finishOperation();
    }
  }

  async function save(): Promise<void> {
    if (
      onboarding.step !== "review" ||
      !generated ||
      operationRef.current
    ) {
      return;
    }

    if (!beginOperation("saving")) {
      return;
    }

    let savedSuccessfully = false;

    try {
      await updateWebsiteDraft(
        website.id,
        generated.request,
      );

      savedSuccessfully = true;

      if (mountedRef.current) {
        window.location.replace(websitePath);
      }
    } catch (error: unknown) {
      if (!mountedRef.current) return;

      if (error instanceof WebsiteDraftApiError) {
        if (error.status === 401) {
          setError(
            "Your session has expired. Sign in again in another tab before retrying.",
          );

          return;
        }

        if (error.status === 404) {
          setError(
            "This website is no longer available.",
          );

          return;
        }

        setError(error.message);

        return;
      }

      setError(
        "Unable to save your website changes. Please try again.",
      );
    } finally {
      if (!savedSuccessfully) {
        finishOperation();
      }
    }
  }

  return {
    step: onboarding.step,

    draft: onboarding.draft,

    saveBusiness: onboarding.saveBusiness,

    saveServices: onboarding.saveServices,

    saveContact: onboarding.saveContact,

    saveBranding: onboarding.saveBranding,

    preview: generated?.preview ?? null,

    generatedRequest:
      generated?.request ?? null,

    isGenerating: operation === "generating",

    isSaving: operation === "saving",

    isBusy: operation !== null,

    error,

    generate,

    save,

    goBack,

    cancelEditing,
  };
}