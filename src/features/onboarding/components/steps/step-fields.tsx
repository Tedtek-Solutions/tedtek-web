import { ArrowLeft, ArrowRight } from "lucide-react";

export const inputClassName =
  "mt-2 w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive";

export function FieldError({
  message,
  id,
}: {
  message?: string;
  id?: string;
}) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="mt-2 text-sm text-destructive"
    >
      {message}
    </p>
  );
}

export function StepActions({
  onBack,
}: {
  onBack: () => void;
}) {
  return (
    <div className="flex justify-between gap-4 border-t pt-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-lg border px-5 py-3 font-medium"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back
      </button>

      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground"
      >
        Continue
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}