"use client";

import { Loader2, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useAuth } from "../hooks/use-auth";

export function LogoutButton() {
  const {
    logout,
    isBusy,
    pendingAction,
    error,
  } = useAuth();

  const isLoggingOut =
    pendingAction === "logout";

  async function handleLogout() {
    try {
      await logout();
    } catch {
      return;
    }

    window.location.replace("/login");
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        disabled={isBusy}
        onClick={handleLogout}
      >
        {isLoggingOut ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <LogOut className="size-4" />
        )}

        {isLoggingOut
          ? "Signing out..."
          : "Sign out"}
      </Button>

      {error && (
        <p
          role="alert"
          className="text-xs text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}