"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  contactSchema,
  type ContactInformation,
} from "../../schemas/contact.schema";

import {
  FieldError,
  StepActions,
  inputClassName,
} from "./step-fields";

interface ContactStepProps {
  contact: ContactInformation;
  onContinue: (contact: ContactInformation) => void;
  onBack: () => void;
}

const fields = [
  {
    name: "email",
    label: "Business email",
    type: "email",
    placeholder: "hello@example.com",
  },
  {
    name: "phone",
    label: "Business phone",
    type: "tel",
    placeholder: "+2348012345678",
  },
  {
    name: "whatsapp",
    label: "WhatsApp number",
    type: "tel",
    placeholder: "+2348012345678",
  },
] as const;

export function ContactStep({
  contact,
  onContinue,
  onBack,
}: ContactStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactInformation>({
    resolver: zodResolver(contactSchema),
    defaultValues: contact,
  });

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">
        How can customers reach you?
      </h1>

      <p className="mt-3 text-muted-foreground">
        Provide the contact details you want displayed
        on your website.
      </p>

      <p className="mt-4 rounded-lg bg-muted p-4 text-sm">
        Provide at least one contact method.
        Use international phone numbers without spaces.
      </p>

      <form
        noValidate
        onSubmit={handleSubmit(onContinue)}
        className="mt-8 space-y-6"
      >
        {fields.map((field) => {
          const error = errors[field.name];

          return (
            <div key={field.name}>
              <label
                htmlFor={field.name}
                className="text-sm font-semibold"
              >
                {field.label}
              </label>

              <input
                id={field.name}
                type={field.type}
                placeholder={field.placeholder}
                className={inputClassName}
                aria-invalid={!!error}
                aria-describedby={
                  error
                    ? `${field.name}-error`
                    : undefined
                }
                {...register(field.name)}
              />

              <FieldError
                id={`${field.name}-error`}
                message={error?.message}
              />
            </div>
          );
        })}

        <StepActions onBack={onBack} />
      </form>
    </div>
  );
}