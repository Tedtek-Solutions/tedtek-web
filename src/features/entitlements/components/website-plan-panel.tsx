"use client";

import Link from "next/link";

import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Crown,
  Layers3,
  Loader2,
  LockKeyhole,
  RefreshCw,
} from "lucide-react";

import {
  Button,
  buttonVariants,
} from "@/components/ui/button";

import type {
  WebsiteTier,
} from "@/api/entitlements/entitlement.contract";

import {
  useWebsiteEntitlement,
} from "../hooks/use-website-entitlement";

interface WebsitePlanPanelProps {
  websiteId: string;
}

const PLAN_NAMES: Record<WebsiteTier, string> = {
  FREE: "Free",
  GET_ONLINE: "Get Online",
  BUSINESS_PRO: "Business Pro",
  BUSINESS_GROWTH: "Business Growth",
};

interface PlanFeatureProps {
  label: string;
  included: boolean;
}

function PlanFeature({
  label,
  included,
}: PlanFeatureProps) {
  return (
    <li className="flex items-center gap-3">
      {included ? (
        <CheckCircle2
          className="size-4 shrink-0 text-emerald-600"
          aria-hidden="true"
        />
      ) : (
        <LockKeyhole
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      )}

      <span
        className={
          included
            ? "text-sm text-foreground"
            : "text-sm text-muted-foreground"
        }
      >
        {label}

        <span className="sr-only">
          {included
            ? " — Included"
            : " — Upgrade required"}
        </span>
      </span>
    </li>
  );
}

export function WebsitePlanPanel({
  websiteId,
}: WebsitePlanPanelProps) {
  const { state, refresh } =
    useWebsiteEntitlement(websiteId);

  if (state.status === "loading") {
    return (
      <section
        role="status"
        aria-label="Loading website plan"
        className="flex min-h-36 items-center justify-center gap-3 rounded-xl border bg-background p-6"
      >
        <Loader2 className="size-5 animate-spin text-primary" />

        <p className="text-sm text-muted-foreground">
          Loading your website plan...
        </p>
      </section>
    );
  }

  if (state.status === "unauthorized") {
    return (
      <section
        role="alert"
        className="space-y-4 rounded-xl border bg-background p-6"
      >
        <h2 className="font-semibold">
          Please sign in again
        </h2>

        <p className="text-sm text-muted-foreground">
          Your session has expired.
        </p>

        <Link
          href="/login"
          className={buttonVariants()}
        >
          Sign in
        </Link>
      </section>
    );
  }

  if (state.status === "not-found") {
    return (
      <section
        role="alert"
        className="rounded-xl border bg-background p-6"
      >
        <p className="text-sm text-muted-foreground">
          This website plan is unavailable.
        </p>
      </section>
    );
  }

  if (state.status === "error") {
    return (
      <section
        role="alert"
        className="space-y-4 rounded-xl border border-destructive/20 bg-background p-6"
      >
        <div className="flex items-center gap-3">
          <AlertCircle className="size-5 text-destructive" />

          <h2 className="font-semibold">
            Website plan unavailable
          </h2>
        </div>

        <p className="text-sm text-muted-foreground">
          {state.message}
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={refresh}
        >
          <RefreshCw className="size-4" />
          Try again
        </Button>
      </section>
    );
  }

  const {
    tier,
    isPaid,
    features,
  } = state.entitlement;

  const planName = PLAN_NAMES[tier];

  return (
    <section className="overflow-hidden rounded-xl border bg-background">
      <div className="space-y-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              {isPaid ? (
                <Crown className="size-5 text-primary" />
              ) : (
                <Layers3 className="size-5 text-primary" />
              )}
            </div>

            <div>
              <h2 className="text-lg font-semibold">
                Your website plan
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Features included with this website.
              </p>
            </div>
          </div>

          <span
            className={
              isPaid
                ? "rounded-full bg-blue-50 px-4 py-1.5 text-sm font-semibold text-blue-700"
                : "rounded-full border bg-muted/50 px-4 py-1.5 text-sm font-semibold"
            }
          >
            {planName}
          </span>
        </div>

        <div className="grid gap-4 border-y py-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Page allowance
            </p>

            <p className="mt-1 text-sm font-semibold">
              {features.maxPages}{" "}
              {features.maxPages === 1
                ? "page"
                : "pages"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Custom domain
            </p>

            <p className="mt-1 text-sm font-semibold">
              {features.canConnectCustomDomain
                ? "Eligible"
                : "Upgrade required"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Tedtek branding
            </p>

            <p className="mt-1 text-sm font-semibold">
              {features.canRemoveBranding
                ? "Removal included"
                : "Required"}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold">
            Plan features
          </h3>

          <ul className="grid gap-4 sm:grid-cols-2">
            <PlanFeature
              label="Website editor"
              included={features.canEditWebsite}
            />

            <PlanFeature
              label="Tedtek subdomain"
              included={
                features.canUseTedtekSubdomain
              }
            />

            <PlanFeature
              label="WhatsApp integration"
              included={features.canUseWhatsApp}
            />

            <PlanFeature
              label="Custom domain connection"
              included={
                features.canConnectCustomDomain
              }
            />

            <PlanFeature
              label="Customer enquiry forms"
              included={
                features.canUseEnquiryForms
              }
            />

            <PlanFeature
              label="SEO configuration"
              included={features.canConfigureSeo}
            />

            <PlanFeature
              label="Website analytics"
              included={
                features.canAccessAnalytics
              }
            />

            <PlanFeature
              label="Premium templates"
              included={
                features.canUsePremiumTemplates
              }
            />
          </ul>

          <p className="text-xs leading-5 text-muted-foreground">
            Some included features may require
            additional setup or activation.
          </p>
        </div>
      </div>

      {!isPaid && (
        <div className="border-t bg-primary/5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="max-w-md space-y-2">
              <h3 className="font-semibold">
                Ready for your own domain?
              </h3>

              <p className="text-sm leading-6 text-muted-foreground">
                Explore Get Online to connect a
                custom domain, remove Tedtek branding
                and unlock more business features.
              </p>
            </div>

            <Link
              href="/pricing"
              className={buttonVariants({
                className: "h-11",
              })}
            >
              View upgrade options
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}