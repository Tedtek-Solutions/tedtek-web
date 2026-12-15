"use client";

import { useEffect, useRef, useState } from "react";

import {
  previewRequestSchema,
  type PreviewData,
  type PreviewTemplate,
} from "@/api/website-factory/preview.contract";

import { generateWebsitePreview } from "@/api/website-factory/preview.api";

import type { OnboardingDraft } from "../types";

type PreviewInput = Pick<
  OnboardingDraft,
  "business" | "services" | "contact" | "branding"
> & {
  offerSlug: string;
};

export function useWebsitePreview(input: PreviewInput) {
  const [selectedTemplate, setSelectedTemplate] =
    useState<PreviewTemplate | null>(null);

  const [preview, setPreview] =
    useState<PreviewData | null>(null);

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

  function selectTemplate(template: PreviewTemplate) {
    if (controllerRef.current) return;

    setSelectedTemplate(template);
    setPreview(null);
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
    setPreview(null);

    try {
      const data = await generateWebsitePreview(
        result.data,
        controller.signal,
      );

      if (!controller.signal.aborted) {
        setPreview(data);
      }
    } catch (error: unknown) {
      if (controller.signal.aborted) return;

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
    preview,
    isGenerating,
    error,
    selectTemplate,
    generate,
  };
}