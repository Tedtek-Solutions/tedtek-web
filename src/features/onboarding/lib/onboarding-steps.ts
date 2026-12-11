import type { OnboardingStep } from "../types";

export const onboardingSteps = [
  { id: "package", label: "Package" },
  { id: "business", label: "Business" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
  { id: "branding", label: "Branding" },
  { id: "review", label: "Review" },
] as const satisfies readonly {
  id: OnboardingStep;
  label: string;
}[];

export function getPreviousStep(
  step: OnboardingStep,
): OnboardingStep {
  const index = onboardingSteps.findIndex(
    (item) => item.id === step,
  );

  return onboardingSteps[index - 1]?.id ?? "package";
}