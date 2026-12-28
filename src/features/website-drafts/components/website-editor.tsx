"use client";

import {
  ArrowLeft,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import type {
  WebsiteDraft,
} from "@/api/website-drafts/website-draft.contract";

import {
  OnboardingProgress,
} from "@/features/onboarding/components/onboarding-progress";

import {
  BusinessStep,
} from "@/features/onboarding/components/steps/business-step";

import {
  ServicesStep,
} from "@/features/onboarding/components/steps/services-step";

import {
  ContactStep,
} from "@/features/onboarding/components/steps/contact-step";

import {
  BrandingStep,
} from "@/features/onboarding/components/steps/branding-step";

import {
  WebsitePreview,
} from "@/features/onboarding/components/website-preview";

import {
  useWebsiteEditor,
} from "../hooks/use-website-editor";

interface WebsiteEditorProps {
  website: WebsiteDraft;
}

export function WebsiteEditor({
  website,
}: WebsiteEditorProps) {
  const {
    step,
    draft,
    preview,
    generatedRequest,
    isGenerating,
    isSaving,
    isBusy,
    error,
    saveBusiness,
    saveServices,
    saveContact,
    saveBranding,
    generate,
    save,
    goBack,
    cancelEditing,
  } = useWebsiteEditor(website);

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            Website management
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Edit website
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            {website.websiteInput.business.name}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={cancelEditing}
        >
          <ArrowLeft className="size-4" />
          Cancel editing
        </Button>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-background p-5">
        <div>
          <p className="text-xs text-muted-foreground">
            Current package
          </p>

          <p className="mt-1 font-semibold">
            Get Online
          </p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground">
            Website template
          </p>

          <p className="mt-1 font-semibold">
            Business Modern
          </p>
        </div>

        <span className="rounded-full border px-3 py-1 text-xs font-medium">
          Editing draft
        </span>
      </div>

      <OnboardingProgress currentStep={step} />

      <div className="mt-8 rounded-2xl border bg-card p-6 shadow-sm sm:p-10">
        {step === "business" && (
          <BusinessStep
            business={draft.business}
            onContinue={saveBusiness}
            onBack={goBack}
          />
        )}

        {step === "services" && (
          <ServicesStep
            services={draft.services}
            onContinue={saveServices}
            onBack={goBack}
          />
        )}

        {step === "contact" && (
          <ContactStep
            contact={draft.contact}
            onContinue={saveContact}
            onBack={goBack}
          />
        )}

        {step === "branding" && (
          <BrandingStep
            branding={draft.branding}
            businessName={draft.business.name}
            onContinue={saveBranding}
            onBack={goBack}
          />
        )}

        {step === "review" && (
          <section
            className="space-y-6"
            aria-busy={isBusy}
          >
            <div>
              <h2 className="text-2xl font-bold">
                Review your website changes
              </h2>

              <p className="mt-3 text-muted-foreground">
                Generate an updated preview before
                saving your changes.
              </p>
            </div>

            <div className="space-y-5 rounded-xl border p-5">
              <div>
                <h3 className="text-lg font-semibold">
                  {draft.business.name}
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  {draft.business.industry}
                  {" · "}
                  {draft.business.location}
                </p>
              </div>

              <p className="whitespace-pre-wrap text-sm">
                {draft.business.description}
              </p>

              <div className="border-t pt-4">
                <p className="text-sm font-medium">
                  Business services
                </p>

                {draft.services.services.length > 0 ? (
                  <ul className="mt-3 space-y-3">
                    {draft.services.services.map(
                      (service, index) => (
                        <li
                          key={`${service.name}-${index}`}
                        >
                          <p className="text-sm font-medium">
                            {service.name}
                          </p>

                          <p className="mt-1 text-sm text-muted-foreground">
                            {service.description}
                          </p>
                        </li>
                      ),
                    )}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">
                    No services provided.
                  </p>
                )}
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-medium">
                  Contact information
                </p>

                <dl className="mt-3 space-y-2 break-words text-sm">
                  <div>
                    <dt className="text-muted-foreground">
                      Email
                    </dt>

                    <dd>
                      {draft.contact.email ||
                        "Not provided"}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-muted-foreground">
                      Phone
                    </dt>

                    <dd>
                      {draft.contact.phone ||
                        "Not provided"}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-muted-foreground">
                      WhatsApp
                    </dt>

                    <dd>
                      {draft.contact.whatsapp ||
                        "Not provided"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-medium">
                  Brand colours
                </p>

                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      label: "Primary",
                      value: draft.branding.primaryColor,
                    },
                    {
                      label: "Secondary",
                      value: draft.branding.secondaryColor,
                    },
                  ].map((color) => (
                    <div
                      key={color.label}
                      className="flex items-center gap-3 rounded-lg border p-3"
                    >
                      <span
                        className="size-10 rounded-md border"
                        style={{
                          backgroundColor: color.value,
                        }}
                      />

                      <div>
                        <p className="text-xs text-muted-foreground">
                          {color.label}
                        </p>

                        <p className="font-mono text-sm uppercase">
                          {color.value}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Button
              type="button"
              size="lg"
              disabled={isBusy}
              onClick={() => void generate()}
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Generating updated preview...
                </>
              ) : preview ? (
                <>
                  <RefreshCw className="size-4" />
                  Regenerate preview
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  Generate updated preview
                </>
              )}
            </Button>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
              >
                {error}
              </div>
            )}

            {isGenerating && (
              <div
                role="status"
                className="rounded-xl border p-10 text-center"
              >
                <Loader2 className="mx-auto size-8 animate-spin text-primary" />

                <p className="mt-4 font-medium">
                  Updating your website preview...
                </p>
              </div>
            )}

            {!preview && !isGenerating && (
              <div className="rounded-xl border border-dashed p-8 text-center">
                <h3 className="font-medium">
                  No updated preview generated
                </h3>

                <p className="mt-2 text-sm text-muted-foreground">
                  Generate a preview to see your
                  changes before saving.
                </p>
              </div>
            )}

            {preview && generatedRequest && (
              <WebsitePreview
                preview={preview}
                businessName={
                  generatedRequest.business.name
                }
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-6">
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isBusy}
                onClick={goBack}
              >
                <ArrowLeft className="size-4" />
                Back
              </Button>

              <Button
                type="button"
                size="lg"
                disabled={
                  isBusy || !generatedRequest
                }
                onClick={() => void save()}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving changes...
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    Save changes
                  </>
                )}
              </Button>
            </div>
          </section>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Saving changes updates your draft only.
        Your live website will not change until you publish again.
      </p>
    </div>
  );
}