"use client";

import {
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import type { OnboardingDraft } from "../types";

import {
  useWebsitePreview,
} from "../hooks/use-website-preview";

import {
  useSaveWebsite,
} from "@/features/website-drafts/hooks/use-save-website";

import {
  SaveWebsitePanel,
} from "@/features/website-drafts/components/save-website-panel";

import {
  TemplateSelector,
} from "./template-selector";

import {
  WebsitePreview,
} from "./website-preview";

type WebsitePreviewPanelProps = Pick<
  OnboardingDraft,
  "business" | "services" | "contact" | "branding"
> & {
  offerSlug: string;
};

export function WebsitePreviewPanel(
  props: WebsitePreviewPanelProps,
) {
  const {
    selectedTemplate,
    preview,
    generatedRequest,
    isGenerating,
    error,
    selectTemplate,
    generate,
  } = useWebsitePreview(props);

  const saveWebsite =
    useSaveWebsite(generatedRequest);

  const isPreviewLocked =
    saveWebsite.isSaving ||
    saveWebsite.isAuthenticating ||
    saveWebsite.isSaved;

  function handleSelectTemplate(
    template: Parameters<typeof selectTemplate>[0],
  ) {
    if (isPreviewLocked) return;

    saveWebsite.resetSaveState();

    selectTemplate(template);
  }

  function handleGenerate() {
    if (isPreviewLocked) return;

    saveWebsite.resetSaveState();

    void generate();
  }

  return (
    <div
      className="mt-8 border-t pt-8"
      aria-busy={isGenerating}
    >
      <TemplateSelector
        selectedTemplate={selectedTemplate}
        onSelect={handleSelectTemplate}
        disabled={
          isGenerating || isPreviewLocked
        }
      />

      {!saveWebsite.isSaved && (
        <button
          type="button"
          disabled={
            !selectedTemplate ||
            isGenerating ||
            isPreviewLocked
          }
          onClick={handleGenerate}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-4 font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <Loader2
                className="size-5 animate-spin"
                aria-hidden="true"
              />

              Generating your website...
            </>
          ) : preview ? (
            <>
              <RefreshCw
                className="size-5"
                aria-hidden="true"
              />

              Regenerate website
            </>
          ) : (
            <>
              <Sparkles
                className="size-5"
                aria-hidden="true"
              />

              Generate My Website
            </>
          )}
        </button>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-destructive/30 bg-destructive/5 p-4"
        >
          <p className="font-medium text-destructive">
            Website generation failed
          </p>

          <p className="mt-2 text-sm text-muted-foreground">
            {error}
          </p>
        </div>
      )}

      {isGenerating && (
        <div
          role="status"
          className="mt-6 rounded-xl border p-8 text-center"
        >
          <Loader2
            className="mx-auto size-8 animate-spin text-primary"
            aria-hidden="true"
          />

          <h3 className="mt-4 font-semibold">
            Building your website
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">
            Applying your business information,
            services and brand identity.
          </p>
        </div>
      )}

      {!preview && !isGenerating && !error && (
        <div className="mt-6 rounded-xl border border-dashed p-8 text-center">
          <h3 className="font-medium">
            Your preview will appear here
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">
            Select a template and generate your
            personalized website.
          </p>
        </div>
      )}

      {preview &&
        generatedRequest &&
        !isGenerating && (
          <>
            <WebsitePreview
              preview={preview}
              businessName={
                generatedRequest.business.name
              }
            />

            <SaveWebsitePanel
              {...saveWebsite}
            />
          </>
        )}

      <p className="mt-5 text-center text-xs text-muted-foreground">
        Preview generation is free. No payment
        has been collected.
      </p>
    </div>
  );
}