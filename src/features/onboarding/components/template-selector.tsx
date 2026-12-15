import { CheckCircle2 } from "lucide-react";

import { cn } from "@/lib/utils";

import {
  BUSINESS_MODERN_TEMPLATE,
  type PreviewTemplate,
} from "@/api/website-factory/preview.contract";

interface TemplateSelectorProps {
  selectedTemplate: PreviewTemplate | null;
  disabled?: boolean;
  onSelect: (template: PreviewTemplate) => void;
}

export function TemplateSelector({
  selectedTemplate,
  disabled = false,
  onSelect,
}: TemplateSelectorProps) {
  const selected =
    selectedTemplate?.id ===
      BUSINESS_MODERN_TEMPLATE.id &&
    selectedTemplate?.version ===
      BUSINESS_MODERN_TEMPLATE.version;

  return (
    <fieldset disabled={disabled}>
      <legend className="text-xl font-semibold">
        Choose your website template
      </legend>

      <p className="mt-2 text-sm text-muted-foreground">
        Your business information and brand colours
        will be applied automatically.
      </p>

      <label
        className={cn(
          "mt-5 block cursor-pointer overflow-hidden rounded-xl border transition-colors",
          selected && "border-primary ring-1 ring-primary",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
        <div
          aria-hidden="true"
          className="bg-slate-100 p-5"
        >
          <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="h-2 w-20 rounded bg-slate-800" />

              <div className="flex gap-2">
                <div className="h-1.5 w-6 rounded bg-slate-300" />
                <div className="h-1.5 w-6 rounded bg-slate-300" />
              </div>
            </div>

            <div className="flex flex-col items-center bg-slate-900 px-6 py-8">
              <div className="h-3 w-36 rounded bg-white" />
              <div className="mt-3 h-2 w-44 rounded bg-slate-400" />
              <div className="mt-4 h-5 w-20 rounded bg-blue-600" />
            </div>

            <div className="space-y-2 p-5">
              <div className="h-2 w-24 rounded bg-slate-800" />
              <div className="h-1.5 w-full rounded bg-slate-200" />
              <div className="h-1.5 w-3/4 rounded bg-slate-200" />
            </div>

            <div className="grid grid-cols-3 gap-2 bg-slate-50 p-4">
              {Array.from({ length: 3 }, (_, index) => (
                <div
                  key={index}
                  className="rounded border bg-white p-3"
                >
                  <div className="h-2 rounded bg-slate-800" />
                  <div className="mt-3 h-1.5 rounded bg-slate-200" />
                  <div className="mt-2 h-1.5 w-2/3 rounded bg-slate-200" />
                </div>
              ))}
            </div>

            <div className="h-6 bg-slate-900" />
          </div>
        </div>

        <div className="flex items-start gap-3 p-5">
          <input
            type="radio"
            name="website-template"
            checked={selected}
            onChange={() =>
              onSelect(BUSINESS_MODERN_TEMPLATE)
            }
            className="mt-1 size-4 accent-primary"
          />

          <div className="flex-1">
            <h3 className="font-semibold">
              Business Modern
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              A clean, professional single-page
              website for service-based businesses.
            </p>

            <p className="mt-3 text-xs text-muted-foreground">
              Hero · About · Services · Contact
            </p>
          </div>

          {selected && (
            <CheckCircle2
              className="size-5 text-primary"
              aria-hidden="true"
            />
          )}
        </div>
      </label>
    </fieldset>
  );
}