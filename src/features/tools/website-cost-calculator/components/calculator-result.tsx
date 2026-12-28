"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { captureAnalyticsEvent } from "@/lib/analytics/client";

import type { CalculatorResult as Result } from "../types";

interface CalculatorResultProps {
  result: Result;
}

export function CalculatorResult({
  result,
}: CalculatorResultProps) {
  return (
    <div
      aria-live="polite"
      className="rounded-2xl bg-brand-dark p-6 text-white md:p-8"
    >
      <p className="text-sm font-semibold uppercase tracking-wider text-blue-300">
        Your estimated website cost
      </p>

      {result.kind === "custom" ? (
        <>
          <h2 className="mt-5 text-3xl font-bold">
            Custom quotation
          </h2>

          <p className="mt-4 leading-relaxed text-slate-300">
            {result.reason}
          </p>

          <Link
            href="/pricing"
            onClick={() =>
              captureAnalyticsEvent({
                name: "website_cost_calculator_cta_clicked",
                recommendation: "custom",
              })
            }
            className="mt-8 inline-flex items-center gap-2 font-semibold text-blue-300 hover:underline"
          >
            Compare standard packages

            <ArrowRight
              className="size-4"
              aria-hidden="true"
            />
          </Link>
        </>
      ) : (
        <>
          <p className="mt-5 text-5xl font-bold tracking-tight">
            {new Intl.NumberFormat("en-NG", {
              style: "currency",
              currency: result.offer.currency,
              maximumFractionDigits: 0,
              minimumFractionDigits: 0,
            }).format(result.estimatedCost)}
          </p>

          <p className="mt-2 text-sm text-slate-300">
            Estimated one-time setup fee
          </p>

          <div className="mt-8 border-t border-white/15 pt-6">
            <p className="text-sm text-blue-300">
              Recommended package
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              {result.offer.name}
            </h2>

            <p className="mt-3 text-slate-300">
              {result.offer.description}
            </p>

            <ul className="mt-6 space-y-3">
              {result.offer.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm"
                >
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-blue-300"
                    aria-hidden="true"
                  />

                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <Link
              href={`/pricing#${result.offer.slug}`}
              onClick={() =>
                captureAnalyticsEvent({
                  name: "website_cost_calculator_cta_clicked",
                  recommendation: result.offer.slug,
                })
              }
              className="mt-8 flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-4 font-semibold text-primary-foreground hover:bg-primary/90"
            >
              View recommended package

              <ArrowRight
                className="size-4"
                aria-hidden="true"
              />
            </Link>

            {result.offer.status === "coming-soon" && (
              <p className="mt-4 text-center text-xs text-slate-300">
                Coming soon — online ordering is not yet
                available.
              </p>
            )}

            {result.offer.status === "unavailable" && (
              <p className="mt-4 text-sm text-slate-300">
                This package is currently unavailable.
              </p>
            )}
          </div>
        </>
      )}

      <p className="mt-8 border-t border-white/15 pt-5 text-xs leading-relaxed text-slate-400">
        Estimates are based on Tedtek&apos;s proposed
        introductory prices. Hosting, domain registration
        and recurring services are excluded.
      </p>
    </div>
  );
}