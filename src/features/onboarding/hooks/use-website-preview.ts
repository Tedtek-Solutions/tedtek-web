"use client";

import { useEffect, useRef, useState } from "react";

import { captureAnalyticsEvent } from "@/lib/analytics/client";

import {
  previewRequestSchema,
  type PreviewData,
  type PreviewRequest,
  type PreviewTemplate,
} from "@/api/website-factory/preview.contract";

import {
  generateWebsitePreview,
} from "@/api/website-factory/preview.api";

import type { OnboardingDraft } from "../types";

type PreviewInput = Pick<
  OnboardingDraft,
  "business" | "services" | "contact" | "branding"
> & {
  offerSlug: string;
};

interface GeneratedWebsite {
  preview: PreviewData;
  request: PreviewRequest;
}

export function useWebsitePreview(
  input: PreviewInput,
) {
  const [selectedTemplate, setSelectedTemplate] =
    useState<PreviewTemplate | null>(null);

  const [generatedWebsite, setGeneratedWebsite] =
    useState<GeneratedWebsite | null>(null);

  const [isGenerating, setIsGenerating] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const controllerRef =
    useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  function selectTemplate(
    template: PreviewTemplate,
  ) {
    if (controllerRef.current) return;

    setSelectedTemplate(template);
    setGeneratedWebsite(null);
    setError(null);
  }

  async function generate() {
    if (controllerRef.current) return;

    if (!selectedTemplate) {
      setError("Please select a website template.");
      return;
    }

    const result = previewRequestSchema.safeParse({
      template: selectedTemplate,
      offerSlug: input.offerSlug,
      business: input.business,
      contact: input.contact,
      branding: input.branding,
      services: input.services.services,
    });

    if (!result.success) {
      setError(
        "Please review your website information.",
      );

      return;
    }

    const controller = new AbortController();

    controllerRef.current = controller;

    setIsGenerating(true);
    setError(null);
    setGeneratedWebsite(null);

    const startedAt = performance.now();

    captureAnalyticsEvent({
      name: "website_preview_requested",
    });

    try {
      const data = await generateWebsitePreview(
        result.data,
        controller.signal,
      );

      if (!controller.signal.aborted) {
        setGeneratedWebsite({
          preview: data,
          request: result.data,
        });

        captureAnalyticsEvent({
          name: "website_preview_generated",
          durationMs: Math.round(
            performance.now() - startedAt,
          ),
        });
      }
    } catch (error: unknown) {
      if (controller.signal.aborted) return;

      captureAnalyticsEvent({
        name: "website_preview_failed",
        durationMs: Math.round(
          performance.now() - startedAt,
        ),
      });

      setError(
        error instanceof Error
          ? error.message
          : "Unable to generate your website preview.",
      );
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;

        if (!controller.signal.aborted) {
          setIsGenerating(false);
        }
      }
    }
  }

  return {
    selectedTemplate,

    preview:
      generatedWebsite?.preview ?? null,

    generatedRequest:
      generatedWebsite?.request ?? null,

    isGenerating,
    error,
    selectTemplate,
    generate,
  };
}