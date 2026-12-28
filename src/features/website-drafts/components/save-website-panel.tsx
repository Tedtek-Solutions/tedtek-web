"use client";

import Link from "next/link";

import {
  Bookmark,
  CheckCircle2,
  ArrowRight,
  Loader2,
} from "lucide-react";

import {
  Button,
  buttonVariants,
} from "@/components/ui/button";

import {
  LoginForm,
} from "@/features/auth/components/login-form";

import {
  RegisterForm,
} from "@/features/auth/components/register-form";

import type {
  useSaveWebsite,
} from "../hooks/use-save-website";

type SaveWebsitePanelProps = ReturnType<
  typeof useSaveWebsite
>;

export function SaveWebsitePanel({
  customer,
  authMode,
  savedWebsite,
  isSaving,
  isAuthBusy,
  error,
  requestSave,
  onAuthenticated,
  changeAuthMode,
  cancelAuthentication,
}: SaveWebsitePanelProps) {
  if (savedWebsite) {
    return (
      <section
        role="status"
        className="mt-6 space-y-5 rounded-xl border border-green-600/20 bg-green-600/5 p-6"
      >
        <div className="flex items-start gap-4">
          <div className="rounded-full bg-green-600/10 p-3 text-green-600">
            <CheckCircle2 className="size-6" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-semibold">
              Website saved successfully!
            </h3>

            <p className="text-sm text-muted-foreground">
              Your website for{" "}
              <span className="font-semibold text-foreground">
                {savedWebsite.websiteInput.business.name}
              </span>{" "}
              has been saved to your Tedtek account.
            </p>

            <p className="text-sm text-muted-foreground">
              You can return to it whenever
              you&apos;re ready.
            </p>
          </div>
        </div>

        <Link
          href="/dashboard"
          className={`${buttonVariants({
            size: "lg",
          })} w-full`}
        >
          Go to my dashboard

          <ArrowRight className="size-4" />
        </Link>

        <p className="text-center text-xs text-muted-foreground">
          No payment has been collected.
          Your website is saved as a draft.
        </p>
      </section>
    );
  }

  return (
    <section
      className="mt-6 space-y-6 rounded-xl border bg-muted/30 p-6"
      aria-busy={isSaving}
    >
      <div className="space-y-2">
        <h3 className="text-xl font-semibold tracking-tight">
          Like your new website?
        </h3>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Save your website for free and
          continue whenever you&apos;re ready.
          You can complete your purchase later.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {authMode ? (
        <div className="space-y-6 rounded-xl border bg-background p-5 sm:p-6">
          <div className="space-y-2">
            <h4 className="text-lg font-semibold">
              {authMode === "register"
                ? "Create your free account"
                : "Sign in to your account"}
            </h4>

            <p className="text-sm text-muted-foreground">
              Your generated website will remain
              here while you complete this step.
            </p>
          </div>

          {authMode === "register" ? (
            <RegisterForm
              onAuthenticated={onAuthenticated}
              analyticsSource="get-online"
            />
          ) : (
            <LoginForm
              onAuthenticated={onAuthenticated}
              //analyticsSource="get-online"
            />
          )}

          <div className="space-y-3 border-t pt-5 text-center">
            <p className="text-sm text-muted-foreground">
              {authMode === "register"
                ? "Already have an account?"
                : "New to Tedtek?"}{" "}

              <button
                type="button"
                disabled={isAuthBusy}
                onClick={() =>
                  changeAuthMode(
                    authMode === "register"
                      ? "login"
                      : "register",
                  )
                }
                className="font-semibold text-primary hover:underline disabled:opacity-50"
              >
                {authMode === "register"
                  ? "Sign in"
                  : "Create an account"}
              </button>
            </p>

            <Button
              type="button"
              variant="ghost"
              disabled={isAuthBusy}
              onClick={cancelAuthentication}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <>
          {customer && (
            <p className="text-sm text-muted-foreground">
              Saving to{" "}
              <span className="font-medium text-foreground">
                {customer.email}
              </span>
            </p>
          )}

          <Button
            type="button"
            size="lg"
            className="h-12 w-full"
            disabled={isSaving || isAuthBusy}
            onClick={() => {
              void requestSave();
            }}
          >
            {isSaving ? (
              <>
                <Loader2 className="size-5 animate-spin" />
                Saving your website...
              </>
            ) : isAuthBusy ? (
              <>
                <Loader2 className="size-5 animate-spin" />
                Checking your account...
              </>
            ) : (
              <>
                <Bookmark className="size-5" />
                Save My Website
              </>
            )}
          </Button>
        </>
      )}

      <p className="text-center text-xs text-muted-foreground">
        Saving your website is completely free.
      </p>
    </section>
  );
}