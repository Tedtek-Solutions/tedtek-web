"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import {
  loginSchema,
  type LoginInput,
  type Customer,
} from "@/api/auth/auth.contract";

import { Button } from "@/components/ui/button";

import { useAuth } from "../hooks/use-auth";
import { AuthField } from "./auth-field";

interface LoginFormProps {
  onAuthenticated?: (customer: Customer) => void;
}

export function LoginForm({
  onAuthenticated,
}: LoginFormProps) {
  const {
    login,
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
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    clearError();
  }, [clearError]);

  const isLoggingIn =
    pendingAction === "login" || isSubmitting;

  async function onSubmit(
    values: LoginInput,
  ) {
    let customer: Customer;

    try {
      customer = await login(values);
    } catch {
      return;
    }

    onAuthenticated?.(customer);
  }

  return (
    <form
      method="post"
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
        <AuthField
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          registration={register("email")}
          error={errors.email?.message}
        />

        <div className="space-y-3">
          <AuthField
            label="Password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            registration={register("password")}
            error={errors.password?.message}
          />

          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          className="h-12 w-full"
          disabled={isBusy || isSubmitting}
        >
          {isLoggingIn && (
            <Loader2 className="size-4 animate-spin" />
          )}

          {isLoggingIn
            ? "Signing in..."
            : "Sign in"}
        </Button>
      </fieldset>
    </form>
  );
}