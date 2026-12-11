import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

import type { OnboardingStep } from "../types";

interface OnboardingProgressProps {
  currentStep: OnboardingStep;
}

const steps: readonly {
  id: OnboardingStep;
  label: string;
}[] = [
  { id: "package", label: "Package" },
  { id: "business", label: "Business" },
  { id: "review", label: "Review" },
];

export function OnboardingProgress({
  currentStep,
}: OnboardingProgressProps) {
  const currentIndex = steps.findIndex(
    (step) => step.id === currentStep,
  );

  return (
    <ol
      aria-label="Onboarding progress"
      className="flex items-start justify-between"
    >
      {steps.map((step, index) => {
        const completed = index < currentIndex;
        const active = index === currentIndex;

        return (
          <li
            key={step.id}
            aria-current={active ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center"
          >
            {index !== 0 && (
              <div
                aria-hidden="true"
                className={cn(
                  "absolute top-5 right-1/2 h-0.5 w-full",
                  index <= currentIndex
                    ? "bg-primary"
                    : "bg-border",
                )}
              />
            )}

            <div
              className={cn(
                "relative z-10 flex size-10 items-center justify-center rounded-full border text-sm font-semibold",
                completed || active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground",
              )}
            >
              {completed ? (
                <Check
                  className="size-4"
                  aria-hidden="true"
                />
              ) : (
                index + 1
              )}
            </div>

            <span
              className={cn(
                "mt-3 text-sm font-medium",
                active
                  ? "text-primary"
                  : "text-muted-foreground",
              )}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}