"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight } from "lucide-react";

import {
  businessSchema,
  type BusinessInformation,
} from "../../schemas/business.schema";

interface BusinessStepProps {
  business: BusinessInformation;
  onContinue: (business: BusinessInformation) => void;
  onBack: () => void;
}

const industries = [
  "Professional Services",
  "Real Estate",
  "Construction",
  "Healthcare",
  "Education",
  "Hospitality",
  "Restaurants and Food",
  "Retail",
  "Technology",
  "Beauty and Wellness",
  "Events and Entertainment",
  "Other",
] as const;

const inputClassName =
  "mt-2 w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive";

export function BusinessStep({
  business,
  onContinue,
  onBack,
}: BusinessStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BusinessInformation>({
    resolver: zodResolver(businessSchema),
    defaultValues: business,
  });

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">
        Tell us about your business
      </h1>

      <p className="mt-3 text-muted-foreground">
        We&apos;ll use this information to personalize
        your website.
      </p>

      <form
        noValidate
        onSubmit={handleSubmit(onContinue)}
        className="mt-8 space-y-6"
      >
        <div>
          <label
            htmlFor="name"
            className="text-sm font-semibold"
          >
            Business name
          </label>

          <input
            id="name"
            placeholder="e.g. Acme Solutions"
            autoComplete="organization"
            className={inputClassName}
            aria-invalid={!!errors.name}
            aria-describedby={
              errors.name ? "name-error" : undefined
            }
            {...register("name")}
          />

          {errors.name && (
            <p
              id="name-error"
              role="alert"
              className="mt-2 text-sm text-destructive"
            >
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="industry"
            className="text-sm font-semibold"
          >
            Industry
          </label>

          <select
            id="industry"
            className={inputClassName}
            aria-invalid={!!errors.industry}
            aria-describedby={
              errors.industry ? "industry-error" : undefined
            }
            {...register("industry")}
          >
            <option value="">Select your industry</option>

            {industries.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
          </select>

          {errors.industry && (
            <p
              id="industry-error"
              role="alert"
              className="mt-2 text-sm text-destructive"
            >
              {errors.industry.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="location"
            className="text-sm font-semibold"
          >
            Business location or service area
          </label>

          <input
            id="location"
            placeholder="e.g. Port Harcourt, Nigeria"
            className={inputClassName}
            aria-invalid={!!errors.location}
            aria-describedby={
              errors.location ? "location-error" : undefined
            }
            {...register("location")}
          />

          {errors.location && (
            <p
              id="location-error"
              role="alert"
              className="mt-2 text-sm text-destructive"
            >
              {errors.location.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="description"
            className="text-sm font-semibold"
          >
            Business description
          </label>

          <textarea
            id="description"
            rows={6}
            maxLength={1500}
            placeholder="Describe what your business does, the customers you serve and what makes your business different."
            className={inputClassName}
            aria-invalid={!!errors.description}
            aria-describedby={
              errors.description
                ? "description-error"
                : "description-help"
            }
            {...register("description")}
          />

          <p
            id="description-help"
            className="mt-2 text-xs text-muted-foreground"
          >
            Provide at least 30 characters.
          </p>

          {errors.description && (
            <p
              id="description-error"
              role="alert"
              className="mt-2 text-sm text-destructive"
            >
              {errors.description.message}
            </p>
          )}
        </div>

        <div className="flex justify-between gap-4 border-t pt-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-lg border px-5 py-3 font-medium"
          >
            <ArrowLeft
              className="size-4"
              aria-hidden="true"
            />
            Back
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground"
          >
            Continue
            <ArrowRight
              className="size-4"
              aria-hidden="true"
            />
          </button>
        </div>
      </form>
    </div>
  );
}