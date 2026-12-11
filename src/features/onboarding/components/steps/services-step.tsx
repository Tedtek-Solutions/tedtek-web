"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";

import {
  MAX_SERVICES,
  servicesSchema,
  type ServicesInformation,
} from "../../schemas/services.schema";

import {
  FieldError,
  StepActions,
  inputClassName,
} from "./step-fields";

interface ServicesStepProps {
  services: ServicesInformation;
  onContinue: (services: ServicesInformation) => void;
  onBack: () => void;
}

export function ServicesStep({
  services,
  onContinue,
  onBack,
}: ServicesStepProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ServicesInformation>({
    resolver: zodResolver(servicesSchema),
    defaultValues: services,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "services",
  });

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">
        What services do you offer?
      </h1>

      <p className="mt-3 text-muted-foreground">
        Tell us about the services your business provides.
      </p>

      <form
        noValidate
        onSubmit={handleSubmit(onContinue)}
        className="mt-8 space-y-6"
      >
        {fields.map((field, index) => {
          const error = errors.services?.[index];

          return (
            <fieldset
              key={field.id}
              className="space-y-4 rounded-xl border p-5"
            >
              <legend className="px-2 font-semibold">
                Service {index + 1}
              </legend>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={fields.length <= 1}
                  onClick={() => remove(index)}
                  aria-label={`Remove service ${index + 1}`}
                  className="p-2 text-destructive disabled:opacity-40"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>

              <div>
                <label
                  htmlFor={`service-name-${field.id}`}
                  className="text-sm font-semibold"
                >
                  Service name
                </label>

                <input
                  id={`service-name-${field.id}`}
                  className={inputClassName}
                  placeholder="e.g. Business Consulting"
                  aria-invalid={!!error?.name}
                  aria-describedby={
                    error?.name
                      ? `name-error-${field.id}`
                      : undefined
                  }
                  {...register(`services.${index}.name`)}
                />

                <FieldError
                  id={`name-error-${field.id}`}
                  message={error?.name?.message}
                />
              </div>

              <div>
                <label
                  htmlFor={`description-${field.id}`}
                  className="text-sm font-semibold"
                >
                  Service description
                </label>

                <textarea
                  id={`description-${field.id}`}
                  rows={4}
                  maxLength={500}
                  className={inputClassName}
                  placeholder="Describe this service."
                  aria-invalid={!!error?.description}
                  aria-describedby={
                    error?.description
                      ? `description-error-${field.id}`
                      : undefined
                  }
                  {...register(
                    `services.${index}.description`,
                  )}
                />

                <FieldError
                  id={`description-error-${field.id}`}
                  message={error?.description?.message}
                />
              </div>
            </fieldset>
          );
        })}

        {fields.length === 0 && (
          <div className="rounded-xl border border-dashed p-8 text-center">
            <p className="font-semibold">
              No services added
            </p>

            <p className="mt-2 text-sm text-muted-foreground">
              Add your first service to continue.
            </p>
          </div>
        )}

        <FieldError
          message={
            errors.services?.root?.message ??
            errors.services?.message
          }
        />

        <button
          type="button"
          disabled={fields.length >= MAX_SERVICES}
          onClick={() =>
            append({
              name: "",
              description: "",
            })
          }
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed p-4 font-medium text-primary disabled:opacity-50"
        >
          <Plus className="size-4" />
          Add another service
        </button>

        <p className="text-center text-sm text-muted-foreground">
          {fields.length} of {MAX_SERVICES} services added
        </p>

        <StepActions onBack={onBack} />
      </form>
    </div>
  );
}