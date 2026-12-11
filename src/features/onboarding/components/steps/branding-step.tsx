"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  brandingSchema,
  defaultBranding,
  type BrandingInformation,
} from "../../schemas/branding.schema";

import { getReadableTextColor } from "../../lib/brand-colors";

import {
  FieldError,
  StepActions,
} from "./step-fields";

interface BrandingStepProps {
  branding: BrandingInformation;
  businessName: string;
  onContinue: (branding: BrandingInformation) => void;
  onBack: () => void;
}

const fields = [
  {
    name: "primaryColor",
    label: "Primary brand colour",
  },
  {
    name: "secondaryColor",
    label: "Secondary brand colour",
  },
] as const;

export function BrandingStep({
  branding,
  businessName,
  onContinue,
  onBack,
}: BrandingStepProps) {
  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<BrandingInformation>({
    resolver: zodResolver(brandingSchema),
    defaultValues: branding,
  });

  const primaryColor = useWatch({
    control,
    name: "primaryColor",
  });

  const secondaryColor = useWatch({
    control,
    name: "secondaryColor",
  });

  const colors = {
    primaryColor,
    secondaryColor,
  };

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">
        Make your website your own
      </h1>

      <p className="mt-3 text-muted-foreground">
        Choose your business colours or use our defaults.
      </p>

      <form
        noValidate
        onSubmit={handleSubmit(onContinue)}
        className="mt-8 space-y-6"
      >
        {fields.map((field) => (
          <div
            key={field.name}
            className="rounded-xl border p-5"
          >
            <label
              htmlFor={field.name}
              className="font-semibold"
            >
              {field.label}
            </label>

            <div className="mt-4 flex items-center gap-4">
              <input
                id={field.name}
                type="color"
                className="h-14 w-20 cursor-pointer rounded-lg border p-1"
                aria-invalid={!!errors[field.name]}
                aria-describedby={
                  errors[field.name]
                    ? `${field.name}-error`
                    : undefined
                }
                {...register(field.name)}
              />

              <span className="font-mono text-sm uppercase">
                {colors[field.name]}
              </span>
            </div>

            <FieldError
              id={`${field.name}-error`}
              message={errors[field.name]?.message}
            />
          </div>
        ))}

        <button
          type="button"
          onClick={() => reset(defaultBranding)}
          className="text-sm font-semibold text-primary"
        >
          Reset to default colours
        </button>

        <div className="overflow-hidden rounded-xl border">
          <div className="border-b bg-muted p-4">
            <p className="text-xs font-semibold uppercase">
              Brand preview
            </p>
          </div>

          <div className="bg-white p-5">
            <p className="text-xl font-bold text-slate-900">
              {businessName || "Your Business"}
            </p>
          </div>

          <div
            className="p-8"
            style={{
              backgroundColor: secondaryColor,
              color: getReadableTextColor(secondaryColor),
            }}
          >
            <h2 className="text-3xl font-bold">
              Welcome to our business
            </h2>

            <p className="mt-4 text-sm">
              Discover our services.
            </p>

            <span
              className="mt-6 inline-flex rounded-lg px-5 py-3 font-semibold"
              style={{
                backgroundColor: primaryColor,
                color: getReadableTextColor(primaryColor),
              }}
            >
              Get in touch
            </span>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          This is a colour preview, not your final
          website design.
        </p>

        <StepActions onBack={onBack} />
      </form>
    </div>
  );
}