"use client";

import Link from "next/link";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Globe,
  Loader2,
  Plus,
  RefreshCw,
} from "lucide-react";

import {
  Button,
  buttonVariants,
} from "@/components/ui/button";

import {
  useWebsiteDrafts,
} from "../hooks/use-website-drafts";

import {
  WebsiteDraftCard,
} from "./website-draft-card";

function WebsiteDraftSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-xl border bg-background"
    >
      <div className="h-36 animate-pulse bg-muted" />

      <div className="space-y-5 p-5">
        <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />

        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />

        <div className="space-y-3">
          <div className="h-4 animate-pulse rounded bg-muted" />

          <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
        </div>

        <div className="h-10 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

export function WebsiteDraftsList() {
  const {
    websites,
    pagination,
    status,
    error,
    isLoading,
    isUnauthorized,
    isEmpty,
    goToPage,
    refresh,
  } = useWebsiteDrafts();

  return (
    <section
      className="space-y-8"
      aria-busy={isLoading}
    >
      <div className="rounded-xl border bg-background p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Saved website drafts
            </p>

            <p className="mt-3 text-3xl font-bold tracking-tight">
              {pagination?.total ?? "—"}
            </p>

            <p className="mt-2 text-sm text-muted-foreground">
              Ready to continue when you are.
            </p>
          </div>

          <div className="rounded-xl bg-primary/10 p-4 text-primary">
            <Globe
              className="size-7"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">
            My websites
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Access your saved business websites.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={refresh}
            aria-label="Refresh websites"
            title="Refresh websites"
          >
            <RefreshCw
              className={
                isLoading
                  ? "size-4 animate-spin"
                  : "size-4"
              }
            />
          </Button>

          <Link
            href="/get-started"
            className={buttonVariants({
              size: "lg",
            })}
          >
            <Plus className="size-4" />

            Create website
          </Link>
        </div>
      </div>

      {isLoading && (
        <div
          role="status"
          className="space-y-4"
        >
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />

            Loading your websites...
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from(
              { length: 3 },
              (_, index) => (
                <WebsiteDraftSkeleton
                  key={index}
                />
              ),
            )}
          </div>
        </div>
      )}

      {isUnauthorized && (
        <div
          role="alert"
          className="space-y-4 rounded-xl border bg-background p-8 text-center"
        >
          <AlertCircle className="mx-auto size-8 text-muted-foreground" />

          <h3 className="text-lg font-semibold">
            Please sign in again
          </h3>

          <p className="text-sm text-muted-foreground">
            Your session has expired.
            Sign in to access your saved websites.
          </p>

          <Button
            type="button"
            onClick={() => {
              window.location.replace("/login");
            }}
          >
            Sign in
          </Button>
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="space-y-4 rounded-xl border border-destructive/20 bg-background p-8 text-center"
        >
          <AlertCircle className="mx-auto size-8 text-destructive" />

          <h3 className="text-lg font-semibold">
            Unable to load websites
          </h3>

          <p className="text-sm text-muted-foreground">
            {error}
          </p>

          <Button
            type="button"
            variant="outline"
            onClick={refresh}
          >
            <RefreshCw className="size-4" />

            Try again
          </Button>
        </div>
      )}

      {isEmpty && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-background px-6 py-16 text-center">
          <div className="mb-5 rounded-full bg-muted p-4">
            <Globe className="size-8 text-muted-foreground" />
          </div>

          <h3 className="text-lg font-semibold">
            Create your first website
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            You haven&apos;t saved any websites yet.
            Tell us about your business and
            generate a personalized website
            preview for free.
          </p>

          <Link
            href="/get-started"
            className={`${buttonVariants({
              size: "lg",
            })} mt-6`}
          >
            <Plus className="size-4" />

            Get started
          </Link>
        </div>
      )}

      {status === "success" &&
        websites.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {websites.map((website) => (
              <WebsiteDraftCard
                key={website.id}
                website={website}
              />
            ))}
          </div>
        )}

      {status === "success" &&
        !isEmpty &&
        websites.length === 0 && (
          <div className="rounded-xl border bg-background p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No websites were found on this page.
            </p>

            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={() => goToPage(1)}
            >
              Return to first page
            </Button>
          </div>
        )}

      {pagination &&
        pagination.totalPages > 1 && (
          <nav
            aria-label="Website pagination"
            className="flex flex-wrap items-center justify-between gap-4 border-t pt-6"
          >
            <p className="text-sm text-muted-foreground">
              Page {pagination.page} of{" "}
              {pagination.totalPages}
            </p>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={pagination.page <= 1}
                onClick={() =>
                  goToPage(pagination.page - 1)
                }
              >
                <ArrowLeft className="size-4" />

                Previous
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={
                  pagination.page >=
                    pagination.totalPages ||
                  pagination.page >= 10_000
                }
                onClick={() =>
                  goToPage(pagination.page + 1)
                }
              >
                Next

                <ArrowRight className="size-4" />
              </Button>
            </div>
          </nav>
        )}
    </section>
  );
}