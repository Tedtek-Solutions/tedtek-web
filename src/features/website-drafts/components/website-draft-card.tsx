import Link from "next/link";

import {
  Globe,
  Eye,
  ArrowRight,
} from "lucide-react";

import {
  buttonVariants,
} from "@/components/ui/button";

import type {
  WebsiteDraft,
} from "@/api/website-drafts/website-draft.contract";

interface WebsiteDraftCardProps {
  website: WebsiteDraft;
}

const dateFormatter = new Intl.DateTimeFormat(
  "en-GB",
  {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  },
);

export function WebsiteDraftCard({
  website,
}: WebsiteDraftCardProps) {
  const {
    business,
    branding,
    services,
  } = website.websiteInput;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-background shadow-sm">
      <div
        className="flex h-36 items-center justify-center px-6 text-center"
        style={{
          backgroundColor:
            branding.secondaryColor,
        }}
      >
        <div className="space-y-3 rounded-lg bg-black/40 p-4 text-white">
          <Globe
            className="mx-auto size-8"
            aria-hidden="true"
          />

          <p className="break-words text-xl font-semibold">
            {business.name}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-5 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="break-words text-lg font-semibold">
              {business.name}
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              {business.industry}
            </p>
          </div>

          <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-medium">
            Saved website
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {business.description}
        </p>

        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">
              Package
            </dt>

            <dd className="font-medium">
              Get Online
            </dd>
          </div>

          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">
              Template
            </dt>

            <dd className="font-medium">
              Business Modern
            </dd>
          </div>

          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">
              Services
            </dt>

            <dd className="font-medium">
              {services.length}
            </dd>
          </div>

          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">
              Location
            </dt>

            <dd className="break-words text-right font-medium">
              {business.location}
            </dd>
          </div>
        </dl>

        <div className="mt-auto space-y-4 border-t pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                role="img"
                aria-label={`Primary brand colour ${branding.primaryColor}`}
                className="size-5 rounded-full border"
                style={{
                  backgroundColor:
                    branding.primaryColor,
                }}
              />

              <span
                role="img"
                aria-label={`Secondary brand colour ${branding.secondaryColor}`}
                className="size-5 rounded-full border"
                style={{
                  backgroundColor:
                    branding.secondaryColor,
                }}
              />
            </div>

            <p className="text-xs text-muted-foreground">
              Updated{" "}
              {dateFormatter.format(
                new Date(website.updatedAt),
              )}
            </p>
          </div>

          <Link
            href={`/dashboard/websites/${encodeURIComponent(website.id)}`}
            className={`${buttonVariants({
              variant: "outline",

              size: "lg",
            })} w-full justify-between`}
          >
            <span className="flex items-center gap-2">
              <Eye className="size-4" />

              View website
            </span>

            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}