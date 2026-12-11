import type {
  CalculatorInput,
  PageCount,
} from "../types";

interface CalculatorFormProps {
  input: CalculatorInput;

  onChange: <K extends keyof CalculatorInput>(
    key: K,
    value: CalculatorInput[K],
  ) => void;

  onReset: () => void;
}

const pageOptions: readonly {
  value: PageCount;
  label: string;
  description: string;
}[] = [
  {
    value: "one",
    label: "Single-page website",
    description: "All your business information on one page.",
  },
  {
    value: "two-to-five",
    label: "2–5 website pages",
    description: "Separate pages for your services and company.",
  },
  {
    value: "more-than-five",
    label: "More than 5 standard pages",
    description: "A larger website with additional content.",
  },
];

const featureOptions = [
  {
    key: "needsCms",
    label: "Content management dashboard",
    description: "Update your website content yourself.",
  },
  {
    key: "needsLeadManagement",
    label: "Customer lead management",
    description: "Capture and organize customer enquiries.",
  },
  {
    key: "needsOnlinePayments",
    label: "Online payments or e-commerce",
    description: "Accept payments or sell products online.",
  },
] as const;

export function CalculatorForm({
  input,
  onChange,
  onReset,
}: CalculatorFormProps) {
  return (
    <div className="rounded-2xl border bg-card p-6 md:p-8">
      <fieldset>
        <legend className="text-xl font-semibold">
          How many pages do you need?
        </legend>

        <div className="mt-5 space-y-3">
          {pageOptions.map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-start gap-4 rounded-lg border p-4 hover:bg-muted"
            >
              <input
                type="radio"
                name="page-count"
                value={option.value}
                checked={input.pageCount === option.value}
                onChange={() =>
                  onChange("pageCount", option.value)
                }
                className="mt-1 size-4 accent-primary"
              />

              <span>
                <span className="block font-medium">
                  {option.label}
                </span>

                <span className="mt-1 block text-sm text-muted-foreground">
                  {option.description}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-8 border-t pt-8">
        <legend className="sr-only">
          Additional requirements
        </legend>

        <h2 className="text-xl font-semibold">
          Additional requirements
        </h2>

        <div className="mt-5 space-y-4">
          {featureOptions.map((feature) => (
            <label
              key={feature.key}
              className="flex cursor-pointer items-start gap-4"
            >
              <input
                type="checkbox"
                checked={input[feature.key]}
                onChange={(event) =>
                  onChange(
                    feature.key,
                    event.target.checked,
                  )
                }
                className="mt-1 size-4 accent-primary"
              />

              <span>
                <span className="block font-medium">
                  {feature.label}
                </span>

                <span className="mt-1 block text-sm text-muted-foreground">
                  {feature.description}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={onReset}
        className="mt-8 text-sm font-medium text-primary hover:underline"
      >
        Reset calculator
      </button>
    </div>
  );
}