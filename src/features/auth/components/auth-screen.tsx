"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useAuth } from "../hooks/use-auth";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";

interface AuthScreenProps {
  mode: "login" | "register";
}

export function AuthScreen({
  mode,
}: AuthScreenProps) {
  const {
    isAuthenticated,
    isInitializing,
    isUnavailable,
    sessionError,
    refreshSession,
  } = useAuth();

  const isLogin = mode === "login";

  useEffect(() => {
    if (isAuthenticated) {
      window.location.replace("/dashboard");
    }
  }, [isAuthenticated]);

  if (isInitializing || isAuthenticated) {
    return (
      <div
        role="status"
        className="flex min-h-64 flex-col items-center justify-center gap-4"
      >
        <Loader2 className="size-6 animate-spin text-primary" />

        <p className="text-sm text-muted-foreground">
          {isAuthenticated
            ? "Opening your dashboard..."
            : "Checking your session..."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">
          {isLogin
            ? "Welcome back"
            : "Create your account"}
        </h1>

        <p className="text-muted-foreground">
          {isLogin
            ? "Sign in to manage your websites and continue growing your business."
            : "Create a free Tedtek account to save and manage your business websites."}
        </p>
      </div>

      {isUnavailable && (
        <div
          role="alert"
          className="space-y-3 rounded-lg border bg-muted p-4"
        >
          <p className="text-sm">
            {sessionError}
          </p>

          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void refreshSession();
            }}
          >
            Retry session check
          </Button>
        </div>
      )}

      {isLogin ? (
        <LoginForm />
      ) : (
        <RegisterForm />
      )}

      <p className="text-center text-sm text-muted-foreground">
        {isLogin
          ? "New to Tedtek?"
          : "Already have an account?"}{" "}

        <Link
          href={isLogin ? "/register" : "/login"}
          className="font-semibold text-primary hover:underline"
        >
          {isLogin
            ? "Create an account"
            : "Sign in"}
        </Link>
      </p>
    </div>
  );
}