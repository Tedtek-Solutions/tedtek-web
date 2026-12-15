"use client";

import { useState } from "react";
import { Monitor, Smartphone } from "lucide-react";

import { cn } from "@/lib/utils";

import type {
  PreviewData,
} from "@/api/website-factory/preview.contract";

type PreviewDevice = "desktop" | "mobile";

interface WebsitePreviewProps {
  preview: PreviewData;
  businessName: string;
}

export function WebsitePreview({
  preview,
  businessName,
}: WebsitePreviewProps) {
  const [device, setDevice] =
    useState<PreviewDevice>("desktop");

  const previewWidth =
    device === "desktop" ? 1024 : 375;

  return (
    <section className="mt-8 overflow-hidden rounded-xl border">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b bg-muted/30 p-4">
        <div>
          <h2 className="font-semibold">
            Your website preview
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            {businessName}
          </p>
        </div>

        <div
          role="group"
          aria-label="Preview device"
          className="flex rounded-lg border bg-background p-1"
        >
          <button
            type="button"
            aria-label="Desktop preview"
            aria-pressed={device === "desktop"}
            onClick={() => setDevice("desktop")}
            className={cn(
              "rounded-md p-2",
              device === "desktop" &&
                "bg-primary text-primary-foreground",
            )}
          >
            <Monitor
              className="size-4"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            aria-label="Mobile preview"
            aria-pressed={device === "mobile"}
            onClick={() => setDevice("mobile")}
            className={cn(
              "rounded-md p-2",
              device === "mobile" &&
                "bg-primary text-primary-foreground",
            )}
          >
            <Smartphone
              className="size-4"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-muted p-3">
        <div
          className="mx-auto overflow-hidden rounded-lg border bg-white shadow-sm"
          style={{ width: previewWidth }}
        >
          <iframe
            title={`${businessName} website preview`}
            srcDoc={preview.html}
            sandbox=""
            referrerPolicy="no-referrer"
            className="block h-[650px] w-full border-0"
          />
        </div>
      </div>

      <div className="border-t p-4">
        <p className="text-xs text-muted-foreground">
          Preview viewport: {previewWidth}px.
          Scroll horizontally if necessary.
          This website has not been published.
        </p>
      </div>
    </section>
  );
}