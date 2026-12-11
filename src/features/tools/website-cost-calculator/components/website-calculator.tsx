"use client";

import { useWebsiteCalculator } from "../hooks/use-website-calculator";

import { CalculatorForm } from "./calculator-form";
import { CalculatorResult } from "./calculator-result";

export function WebsiteCalculator() {
  const {
    input,
    result,
    updateInput,
    reset,
  } = useWebsiteCalculator();

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <CalculatorForm
        input={input}
        onChange={updateInput}
        onReset={reset}
      />

      <CalculatorResult result={result} />
    </div>
  );
}