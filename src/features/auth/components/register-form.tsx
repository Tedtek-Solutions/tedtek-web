"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import {
  registerSchema,
  type RegisterInput,
  type Customer,
} from "@/api/auth/auth.contract";

import {
  captureAnalyticsEvent,
  type RegistrationSource,
} from "@/lib/analytics/client";

import { Button } from "@/components/ui/button";

import { useAuth } from "../hooks/use-auth";
import { AuthField } from "./auth-field";

interface RegisterFormProps {
  onAuthenticated?: (customer: Customer) => void;
  analyticsSource?: RegistrationSource;
}

export function RegisterForm({
  onAuthenticated,
  analyticsSource = "standalone",
}: RegisterFormProps) {
  const {
    register: registerCustomer,
    error,
    isBusy,
    pendingAction,
    clearError,
  } = useAuth();

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),

    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    clearError();
  }, [clearError]);

  const isRegistering =
    pendingAction === "register" || isSubmitting;

  async function onSubmit(
    values: RegisterInput,
  ) {
    let customer: Customer;

    try {
      customer = await registerCustomer(values);
    } catch {
      return;
    }

    captureAnalyticsEvent({
      name: "customer_registered",
      source: analyticsSource,
    });
    
    onAuthenticated?.(customer);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
    >
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <fieldset
        disabled={isBusy || isSubmitting}
        className="space-y-5"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <AuthField
            label="First name"
            placeholder="First name"
            autoComplete="given-name"
            registration={register("firstName")}
            error={errors.firstName?.message}
          />

          <AuthField
            label="Last name"
            placeholder="Last name"
            autoComplete="family-name"
            registration={register("lastName")}
            error={errors.lastName?.message}
          />
        </div>

        <AuthField
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          registration={register("email")}
          error={errors.email?.message}
        />

        <div className="space-y-2">
          <AuthField
            label="Password"
            type="password"
            placeholder="Create a secure password"
            autoComplete="new-password"
            registration={register("password")}
            error={errors.password?.message}
          />

          <p className="text-xs text-muted-foreground">
            Use at least 15 characters.
          </p>
        </div>

        <Button
          type="submit"
          className="h-12 w-full"
          disabled={isBusy || isSubmitting}
        >
          {isRegistering && (
            <Loader2 className="size-4 animate-spin" />
          )}

          {isRegistering
            ? "Creating your account..."
            : "Create account"}
        </Button>
      </fieldset>
    </form>
  );
}