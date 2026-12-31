"use client";

import Link from "next/link";

import {
  AlertCircle,
  ArrowLeft,
  Globe,
  Loader2,
  Pencil,
  RefreshCw,
} from "lucide-react";

import {
  Button,
  buttonVariants,
} from "@/components/ui/button";

import {
  WebsitePreview,
} from "@/features/onboarding/components/website-preview";

import {
  useSavedWebsite,
} from "../hooks/use-saved-website";

import {
  WebsitePublicationPanel,
} from "./website-publication-panel";

import {
  WebsitePlanPanel,
} from "@/features/entitlements/components/website-plan-panel";

interface SavedWebsiteViewProps {
  id: string;
  verificationEmail: string | null;
}

export function SavedWebsiteView({
  id,
  verificationEmail,
}: SavedWebsiteViewProps) {
  const {
    state,
    refresh,
  } = useSavedWebsite(id);

  return (
    <div className="space-y-8">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />

        Back to dashboard
      </Link>

      {state.status === "loading" && (
        <div
          role="status"
          className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border bg-background"
        >
          <Loader2 className="size-8 animate-spin text-primary" />

          <p className="text-sm text-muted-foreground">
            Loading your saved website...
          </p>
        </div>
      )}

      {state.status === "unauthorized" && (
        <div
          role="alert"
          className="space-y-4 rounded-xl border bg-background p-8 text-center"
        >
          <AlertCircle className="mx-auto size-8 text-muted-foreground" />

          <h2 className="text-xl font-semibold">
            Please sign in again
          </h2>

          <p className="text-sm text-muted-foreground">
            Sign in to access your saved website.
          </p>

          <Button
            type="button"
            onClick={() =>
              window.location.replace("/login")
            }
          >
            Sign in
          </Button>
        </div>
      )}

      {state.status === "not-found" && (
        <div className="space-y-4 rounded-xl border bg-background p-8 text-center">
          <Globe className="mx-auto size-8 text-muted-foreground" />

          <h2 className="text-xl font-semibold">
            Website not found
          </h2>

          <p className="text-sm text-muted-foreground">
            This website is unavailable or does
            not belong to your account.
          </p>

          <Link
            href="/dashboard"
            className={buttonVariants()}
          >
            Return to dashboard
          </Link>
        </div>
      )}

      {state.status === "error" && (
        <div
          role="alert"
          className="space-y-4 rounded-xl border bg-background p-8 text-center"
        >
          <AlertCircle className="mx-auto size-8 text-destructive" />

          <h2 className="text-xl font-semibold">
            Unable to load website
          </h2>

          <p className="text-sm text-muted-foreground">
            {state.message}
          </p>

          <Button
            type="button"
            variant="outline"
            onClick={refresh}
          >
            Try again
          </Button>
        </div>
      )}

      {state.status === "ready" && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight">
                {state.website.websiteInput.business.name}
              </h1>

              <p className="text-sm text-muted-foreground">
                Business Modern Template
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={state.isGenerating}
                onClick={refresh}
              >
                <RefreshCw
                  className={
                    state.isGenerating
                      ? "size-4 animate-spin"
                      : "size-4"
                  }
                />

                Refresh preview
              </Button>

              <Link
                href={`/dashboard/websites/${encodeURIComponent(state.website.id)}/edit`}
                className={buttonVariants()}
              >
                <Pencil className="size-4" />

                Edit website
              </Link>
            </div>
          </div>

          <div className="rounded-xl border bg-background p-6">
            <h2 className="text-lg font-semibold">
              Business information
            </h2>

            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted-foreground">
                  Industry
                </dt>

                <dd className="mt-1 font-medium">
                  {state.website.websiteInput.business.industry}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-muted-foreground">
                  Location
                </dt>

                <dd className="mt-1 font-medium">
                  {state.website.websiteInput.business.location}
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="text-sm text-muted-foreground">
                  Description
                </dt>

                <dd className="mt-1 whitespace-pre-wrap">
                  {state.website.websiteInput.business.description}
                </dd>
              </div>
            </dl>
          </div>

          <WebsitePlanPanel
            key={`plan-${state.website.id}`}
            websiteId={state.website.id}
          />

          <WebsitePublicationPanel
            key={`publication-${state.website.id}`}
            websiteId={state.website.id}
            verificationEmail={verificationEmail}
            businessName={
              state.website.websiteInput.business.name
            }
          />

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">
              Website preview
            </h2>

            {state.isGenerating && (
              <div
                role="status"
                className="rounded-xl border bg-background p-10 text-center"
              >
                <Loader2 className="mx-auto size-8 animate-spin text-primary" />

                <p className="mt-4 font-medium">
                  Regenerating your website...
                </p>
              </div>
            )}

            {state.previewError && (
              <div
                role="alert"
                className="space-y-4 rounded-xl border border-destructive/20 bg-background p-6"
              >
                <p className="text-sm text-destructive">
                  {state.previewError}
                </p>

                <Button
                  type="button"
                  variant="outline"
                  onClick={refresh}
                >
                  Try again
                </Button>
              </div>
            )}

            {state.preview && (
              <WebsitePreview
                preview={state.preview}
                businessName={
                  state.website.websiteInput.business.name
                }
              />
            )}
          </section>
        </>
      )}
    </div>
  );
}