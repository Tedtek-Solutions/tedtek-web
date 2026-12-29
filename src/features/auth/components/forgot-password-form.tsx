"use client";

import Link from "next/link";
import { useState } from "react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Loader2,
  MailCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  forgotPassword,
  PasswordRecoveryApiError,
} from "@/api/auth/password-recovery.api";

import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/api/auth/password-recovery.contract";

import { AuthField } from "./auth-field";

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,

    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(
      forgotPasswordSchema,
    ),

    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(
    values: ForgotPasswordInput,
  ) {
    setError(null);

    try {
      await forgotPassword(values);

      reset();
      setSent(true);
    } catch (error) {
      if (
        error instanceof PasswordRecoveryApiError
      ) {
        setError(error.message);
        return;
      }

      setError(
        "Unable to request a password reset. Check your connection and try again.",
      );
    }
  }

  if (sent) {
    return (
      <div
        role="status"
        className="space-y-6 text-center"
      >
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blue-50">
          <MailCheck className="size-8 text-blue-600" />
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl font-bold tracking-tight">
            Check your inbox
          </h1>

          <p className="text-sm leading-6 text-muted-foreground">
            If an account exists with the email
            address you entered, you&apos;ll
            receive a password reset link shortly.
          </p>
        </div>

        <div className="rounded-xl border bg-muted/40 p-4 text-left">
          <p className="text-sm font-medium">
            Didn&apos;t receive an email?
          </p>

          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
            <li>Check your spam or junk folder.</li>

            <li>
              Make sure you entered the correct
              email address.
            </li>

            <li>
              Wait at least one minute before
              requesting another link.
            </li>
          </ul>
        </div>

        <Button
          type="button"
          variant="outline"
          className="h-12 w-full"
          onClick={() => {
            setError(null);
            setSent(false);
          }}
        >
          Try another email address
        </Button>

        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-blue-50">
          <KeyRound className="size-7 text-blue-600" />
        </div>

        <h1 className="text-3xl font-bold tracking-tight">
          Forgot your password?
        </h1>

        <p className="leading-7 text-muted-foreground">
          Enter the email address associated with
          your account and we&apos;ll send you a
          link to reset your password.
        </p>
      </div>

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
          disabled={isSubmitting}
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

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-12 w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Sending reset link...
              </>
            ) : (
              <>
                Send reset link
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </fieldset>
      </form>

      <div className="text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to sign in
        </Link>
      </div>
    </div>
  );
}