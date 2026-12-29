"use client";

import Link from "next/link";

import {
  useEffect,
  useRef,
  useState,
} from "react";
import { AuthField } from "./auth-field";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  LockKeyhole,
} from "lucide-react";

import {
  Button,
  buttonVariants,
} from "@/components/ui/button";

import {
  resetPassword,
  PasswordRecoveryApiError,
} from "@/api/auth/password-recovery.api";

import {
  resetTokenSchema,
  resetPasswordFormSchema,
  type ResetPasswordFormInput,
} from "@/api/auth/password-recovery.contract";

type ResetState =
  | "loading"
  | "ready"
  | "invalid"
  | "success";

export function ResetPasswordView() {
  const [state, setState] =
    useState<ResetState>("loading");

  const [error, setError] =
    useState<string | null>(null);

  const tokenRef = useRef<string | null>(null);

  const initialized = useRef(false);

  const submitting = useRef(false);

  const {
    register,
    handleSubmit,
    reset,

    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<ResetPasswordFormInput>({
    resolver: zodResolver(
      resetPasswordFormSchema,
    ),

    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;

    const params = new URLSearchParams(
      window.location.hash.slice(1),
    );

    const tokens = params.getAll("token");

    // Remove sensitive information from the URL.
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname,
    );

    const result = resetTokenSchema.safeParse(
      tokens.length === 1
        ? tokens[0]
        : undefined,
    );

    if (result.success) {
      tokenRef.current = result.data;
    }

    queueMicrotask(() => {
      setState(
        result.success ? "ready" : "invalid",
      );
    });
  }, []);

  async function onSubmit(
    values: ResetPasswordFormInput,
  ) {
    const token = tokenRef.current;

    if (!token || submitting.current) {
      return;
    }

    submitting.current = true;

    setError(null);

    try {
      await resetPassword({
        token,
        password: values.password,
      });

      tokenRef.current = null;

      reset();

      setState("success");
    } catch (error) {
      if (
        error instanceof PasswordRecoveryApiError
      ) {
        if (error.status === 400) {
          tokenRef.current = null;

          reset();

          setState("invalid");

          return;
        }

        setError(error.message);

        return;
      }

      setError(
        "We couldn't confirm the password reset. Check your connection and try again.",
      );
    } finally {
      submitting.current = false;
    }
  }

  if (state === "loading") {
    return (
      <div
        role="status"
        className="flex min-h-48 flex-col items-center justify-center gap-4"
      >
        <Loader2 className="size-8 animate-spin text-primary" />

        <p className="text-sm text-muted-foreground">
          Preparing your password reset...
        </p>
      </div>
    );
  }

  if (state === "invalid") {
    return (
      <div
        role="alert"
        className="space-y-6 text-center"
      >
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-50">
          <AlertCircle className="size-8 text-amber-600" />
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl font-bold tracking-tight">
            Reset link unavailable
          </h1>

          <p className="text-sm leading-6 text-muted-foreground">
            This password reset link may have
            expired, already been used or been
            replaced by a newer request.
          </p>
        </div>

        <Link
          href="/forgot-password"
          className={buttonVariants({
            className: "h-12 w-full",
          })}
        >
          Request a new link
          <ArrowRight className="size-4" />
        </Link>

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

  if (state === "success") {
    return (
      <div
        role="status"
        className="space-y-6 text-center"
      >
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50">
          <CheckCircle2 className="size-8 text-emerald-600" />
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl font-bold tracking-tight">
            Password reset successfully
          </h1>

          <p className="text-sm leading-6 text-muted-foreground">
            Your password has been updated.
            Sign in with your new password to
            continue managing your websites.
          </p>
        </div>

        <div className="rounded-xl border bg-muted/40 p-4 text-sm leading-6 text-muted-foreground">
          For your security, we&apos;ve signed
          you out of your existing sessions.
        </div>

        <Button
          type="button"
          className="h-12 w-full"
          onClick={() =>
            window.location.replace("/login")
          }
        >
          Sign in to your account
          <ArrowRight className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-blue-50">
          <LockKeyhole className="size-7 text-blue-600" />
        </div>

        <h1 className="text-3xl font-bold tracking-tight">
          Set a new password
        </h1>

        <p className="leading-7 text-muted-foreground">
          Choose a strong, unique password
          for your Tedtek account.
        </p>
      </div>

      <form
        method="post"
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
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
            label="New password"
            type="password"
            placeholder="Enter your new password"
            autoComplete="new-password"
            description="Use at least 15 characters. A memorable passphrase works well."
            registration={register("password")}
            error={errors.password?.message}
          />

          <AuthField
            label="Confirm new password"
            type="password"
            placeholder="Repeat your new password"
            autoComplete="new-password"
            registration={register(
              "confirmPassword",
            )}
            error={
              errors.confirmPassword?.message
            }
          />

          <Button
            type="submit"
            className="h-12 w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Updating password...
              </>
            ) : (
              <>
                Reset password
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