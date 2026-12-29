"use client";

import Link from "next/link";
import { Logo } from "@/components/shared/logo";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MailCheck,
  RefreshCw,
} from "lucide-react";

import {
  Button,
  buttonVariants,
} from "@/components/ui/button";

import {
  EmailVerificationApiError,
  verifyEmail,
} from "@/api/auth/email-verification.api";

import {
  verifyEmailSchema,
} from "@/api/auth/email-verification.contract";

type VerificationState =
  | "loading"
  | "ready"
  | "verifying"
  | "success"
  | "invalid"
  | "rate-limited"
  | "error";

export function VerifyEmailView() {
  const [state, setState] =
    useState<VerificationState>("loading");

  const tokenRef = useRef<string | null>(null);

  const initialized = useRef(false);

  const verifying = useRef(false);

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;

    const hash = window.location.hash.slice(1);

    const params = new URLSearchParams(hash);

    const tokens = params.getAll("token");

    // Remove the token from the visible URL.
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname,
    );

    const result = verifyEmailSchema.safeParse({
      token:
        tokens.length === 1
          ? tokens[0]
          : undefined,
    });

    if (result.success) {
      tokenRef.current = result.data.token;
    }

    queueMicrotask(() => {
      setState(
        result.success ? "ready" : "invalid",
      );
    });
  }, []);

  async function handleVerification() {
    const token = tokenRef.current;

    if (!token || verifying.current) return;

    verifying.current = true;

    setState("verifying");

    try {
      await verifyEmail(token);

      tokenRef.current = null;

      setState("success");
    } catch (error) {
      if (
        error instanceof EmailVerificationApiError
      ) {
        if (error.status === 400) {
          tokenRef.current = null;

          setState("invalid");

          return;
        }

        if (error.status === 429) {
          setState("rate-limited");

          return;
        }
      }

      setState("error");
    } finally {
      verifying.current = false;
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo size="lg" />
        </div>

        <section
          aria-live="polite"
          aria-busy={
            state === "loading" ||
            state === "verifying"
          }
          className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-10"
        >
          {state === "loading" && (
            <div role="status">
              <Loader2 className="mx-auto size-10 animate-spin text-blue-600" />

              <p className="mt-5 text-sm text-slate-600">
                Preparing your verification...
              </p>
            </div>
          )}

          {(state === "ready" ||
            state === "verifying") && (
            <>
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blue-50">
                <MailCheck className="size-8 text-blue-600" />
              </div>

              <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-950">
                Verify your email
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Confirm your email address to publish
                your website and continue setting up
                your business online.
              </p>

              <Button
                type="button"
                className="mt-7 w-full"
                disabled={state === "verifying"}
                onClick={() =>
                  void handleVerification()
                }
              >
                {state === "verifying" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify email address
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>

              <p className="mt-5 text-xs leading-5 text-slate-500">
                Only continue if you requested
                this verification email.
              </p>
            </>
          )}

          {state === "success" && (
            <>
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50">
                <CheckCircle2 className="size-8 text-emerald-600" />
              </div>

              <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-950">
                Email verified
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Your email address has been confirmed.
                You can now continue to your dashboard
                and publish your website.
              </p>

              <Link
                href="/dashboard"
                className={buttonVariants({
                  className: "mt-7 w-full",
                })}
              >
                Go to dashboard
                <ArrowRight className="size-4" />
              </Link>

              <Link
                href="/login"
                className="mt-5 inline-block text-sm font-medium text-blue-600 hover:underline"
              >
                Sign in to your account
              </Link>
            </>
          )}

          {state === "invalid" && (
            <>
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-50">
                <AlertCircle className="size-8 text-amber-600" />
              </div>

              <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-950">
                Verification link unavailable
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                This link may have expired, already
                been used or been replaced by a newer
                verification email.
              </p>

              <Link
                href="/dashboard"
                className={buttonVariants({
                  className: "mt-7 w-full",
                })}
              >
                Return to dashboard
                <ArrowRight className="size-4" />
              </Link>
            </>
          )}

          {(state === "error" ||
            state === "rate-limited") && (
            <>
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-50">
                <AlertCircle className="size-8 text-red-600" />
              </div>

              <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-950">
                {state === "rate-limited"
                  ? "Please wait a moment"
                  : "Unable to verify your email"}
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                {state === "rate-limited"
                  ? "There have been too many verification attempts. Please wait before trying again."
                  : "We couldn't complete your verification. Check your connection and try again."}
              </p>

              <Button
                type="button"
                className="mt-7 w-full"
                onClick={() =>
                  void handleVerification()
                }
              >
                <RefreshCw className="size-4" />
                Try again
              </Button>
            </>
          )}
        </section>

        <footer className="mt-8 flex flex-col items-center gap-3">
          <p className="text-center text-xs text-slate-500">
            Tedtek Solutions. All rights reserved.
          </p>

          <Link
            href="/"
            className="text-xs font-medium text-blue-600 hover:underline"
          >
            Return to homepage
          </Link>
        </footer>
      </div>
    </main>
  );
}