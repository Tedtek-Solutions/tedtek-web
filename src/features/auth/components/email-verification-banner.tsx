"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import {
  CheckCircle2,
  Loader2,
  Mail,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  EmailVerificationApiError,
  requestEmailVerification,
} from "@/api/auth/email-verification.api";

interface EmailVerificationBannerProps {
  email: string;
}

type RequestState =
  | "idle"
  | "sending"
  | "sent"
  | "error";

const RESEND_COOLDOWN_SECONDS = 60;

export function EmailVerificationBanner({
  email,
}: EmailVerificationBannerProps) {
  const router = useRouter();

  const [state, setState] =
    useState<RequestState>("idle");

  const [error, setError] =
    useState<string | null>(null);

  const [remaining, setRemaining] =
    useState(0);

  const [hasSent, setHasSent] =
    useState(false);

  const sending = useRef(false);

  const cooldownUntil = useRef(0);

  const isCoolingDown = remaining > 0;

  const isSending = state === "sending";

  useEffect(() => {
    if (!isCoolingDown) return;

    const interval = window.setInterval(() => {
      const seconds = Math.max(
        0,
        Math.ceil(
          (cooldownUntil.current - Date.now()) /
            1000,
        ),
      );

      setRemaining(seconds);
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [isCoolingDown]);

  useEffect(() => {
    function refreshVerificationStatus() {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }

    document.addEventListener(
      "visibilitychange",
      refreshVerificationStatus,
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        refreshVerificationStatus,
      );
    };
  }, [router]);

  function startCooldown() {
    cooldownUntil.current =
      Date.now() + RESEND_COOLDOWN_SECONDS * 1000;

    setRemaining(RESEND_COOLDOWN_SECONDS);
  }

  async function handleSendVerification() {
    if (
      sending.current ||
      Date.now() < cooldownUntil.current
    ) {
      return;
    }

    sending.current = true;

    setState("sending");
    setError(null);

    try {
      const response =
        await requestEmailVerification();

      if (response.data.alreadyVerified) {
        setState("idle");
        router.refresh();
        return;
      }

      setHasSent(true);
      setState("sent");

      startCooldown();
    } catch (error) {
      setState("error");

      if (
        error instanceof EmailVerificationApiError
      ) {
        if (error.status === 401) {
          router.replace("/login");
          return;
        }

        if (error.status === 429) {
          startCooldown();

          setError(
            "Too many verification requests. Please wait before trying again.",
          );

          return;
        }

        setError(error.message);

        return;
      }

      setError(
        "Unable to send your verification email. Please try again.",
      );
    } finally {
      sending.current = false;
    }
  }

  return (
    <section
      aria-labelledby="verification-banner-title"
      className="mb-8 rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-blue-600">
            {state === "sent" ? (
              <CheckCircle2 className="size-5" />
            ) : (
              <Mail className="size-5" />
            )}
          </div>

          <div className="min-w-0">
            <h2
              id="verification-banner-title"
              className="font-semibold text-slate-950"
            >
              {state === "sent"
                ? "Check your inbox"
                : "Verify your email address"}
            </h2>

            <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600">
              {state === "sent" ? (
                <>
                  We sent a verification link to{" "}
                  <strong className="break-all font-medium text-slate-900">
                    {email}
                  </strong>
                  . The link expires in 30 minutes.
                </>
              ) : (
                <>
                  Verify{" "}
                  <strong className="break-all font-medium text-slate-900">
                    {email}
                  </strong>{" "}
                  to get ready to publish your website.
                  You can continue editing your drafts
                  in the meantime.
                </>
              )}
            </p>

            {state === "sent" && (
              <p
                role="status"
                className="mt-2 text-xs text-slate-500"
              >
                If you cannot find the email,
                check your spam or junk folder.
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="mt-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
          <Button
            type="button"
            disabled={isSending || isCoolingDown}
            onClick={() =>
              void handleSendVerification()
            }
            className="w-full sm:w-auto"
          >
            {isSending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Sending...
              </>
            ) : isCoolingDown ? (
              `Resend in ${remaining}s`
            ) : hasSent ? (
              <>
                <RefreshCw className="size-4" />
                Resend email
              </>
            ) : (
              <>
                <Mail className="size-4" />
                Send verification email
              </>
            )}
          </Button>

          <button
            type="button"
            onClick={() => router.refresh()}
            className="text-xs font-medium text-blue-700 hover:underline"
          >
            I&apos;ve already verified my email
          </button>
        </div>
      </div>
    </section>
  );
}