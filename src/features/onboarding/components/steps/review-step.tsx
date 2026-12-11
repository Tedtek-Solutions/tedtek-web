import { ArrowLeft, CheckCircle2 } from "lucide-react";

import type { IntroductoryOffer } from "@/types/offer";
import type { BusinessInformation } from "../../schemas/business.schema";
import type { ServicesInformation } from "../../schemas/services.schema";
import type { ContactInformation } from "../../schemas/contact.schema";
import type { BrandingInformation } from "../../schemas/branding.schema";
interface ReviewStepProps {
  business: BusinessInformation;
  services: ServicesInformation;
  contact: ContactInformation;
  branding: BrandingInformation;
  offer: IntroductoryOffer;
  onBack: () => void;
}

export function ReviewStep({
  business,
  services,
  contact,
  branding,
  offer,
  onBack,
}: ReviewStepProps) {
  const fields = [
    { label: "Business name", value: business.name },
    { label: "Industry", value: business.industry },
    { label: "Location", value: business.location },
    { label: "Description", value: business.description },
  ];

  return (
    <div>
      <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <CheckCircle2 aria-hidden="true" />
      </div>

      <h1 className="mt-5 text-3xl font-bold tracking-tight">
        Review your business information
      </h1>

      <p className="mt-3 text-muted-foreground">
        Make sure your information is correct.
      </p>

      <div className="mt-8 rounded-xl border p-6">
        <p className="text-sm text-muted-foreground">
          Selected package
        </p>

        <h2 className="mt-2 text-xl font-semibold">
          {offer.name}
        </h2>
      </div>

      <dl className="mt-6 divide-y rounded-xl border px-6">
        {fields.map((field) => (
          <div key={field.label} className="py-5">
            <dt className="text-sm text-muted-foreground">
              {field.label}
            </dt>

            <dd className="mt-2 whitespace-pre-wrap break-words font-medium">
              {field.value || "Not provided"}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 rounded-xl border p-6">
        <h2 className="text-xl font-semibold">
          Business services
        </h2>

        {services.services.length > 0 ? (
          <div className="mt-4 divide-y">
            {services.services.map((service, index) => (
              <article
                key={`${service.name}-${index}`}
                className="py-4"
              >
                <h3 className="font-semibold">
                  {service.name}
                </h3>

                <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                  {service.description}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            No services provided.
          </p>
        )}
      </div>

      <div className="mt-6 rounded-xl border p-6">
        <h2 className="text-xl font-semibold">
          Contact information
        </h2>

        <dl className="mt-4 space-y-4">
          {[
            { label: "Email", value: contact.email },
            { label: "Phone", value: contact.phone },
            { label: "WhatsApp", value: contact.whatsapp },
          ].map((field) => (
            <div key={field.label}>
              <dt className="text-sm text-muted-foreground">
                {field.label}
              </dt>

              <dd className="mt-1 break-words font-medium">
                {field.value || "Not provided"}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-6 rounded-xl border p-6">
        <h2 className="text-xl font-semibold">
          Brand identity
        </h2>

        <div className="mt-4 grid grid-cols-2 gap-4">
          {[
            {
              label: "Primary colour",
              value: branding.primaryColor,
            },
            {
              label: "Secondary colour",
              value: branding.secondaryColor,
            },
          ].map((color) => (
            <div
              key={color.label}
              className="rounded-lg border p-4"
            >
              <div
                className="h-16 rounded-md border"
                style={{ backgroundColor: color.value }}
              />

              <p className="mt-3 text-sm font-medium">
                {color.label}
              </p>

              <p className="mt-1 font-mono text-sm uppercase">
                {color.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-5">
        <h2 className="font-semibold">
          Your business information is ready
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Website generation is not yet available.
          No order has been placed and no payment has
          been collected.
        </p>
      </div>

      <button
        type="button"
        onClick={onBack}
        className="mt-8 inline-flex items-center gap-2 rounded-lg border px-5 py-3 font-medium"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Edit brand identity
      </button>
    </div>
  );
}