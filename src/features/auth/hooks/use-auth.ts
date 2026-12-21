"use client";

import { useEffect } from "react";
import { useStore } from "zustand";

import { authStore } from "../store/auth.store";

export function useAuth() {
  const {
    session,
    pendingAction,
    actionError,
    initialize,
    refreshSession,
    login,
    register,
    logout,
    clearError,
  } = useStore(authStore);

  useEffect(() => {
    if (
      session.status === "idle" &&
      pendingAction === null
    ) {
      void initialize();
    }
  }, [
    session.status,
    pendingAction,
    initialize,
  ]);

  const isInitializing =
    session.status === "idle" ||
    session.status === "checking";

  const isAuthenticated =
    session.status === "authenticated";

  const isAnonymous =
    session.status === "anonymous";

  const isUnavailable =
    session.status === "unavailable";

  const isSubmitting =
    pendingAction !== null;

  const isBusy =
    isInitializing || isSubmitting;

  return {
    customer: session.customer,

    sessionStatus: session.status,

    sessionError:
      session.status === "unavailable"
        ? session.message
        : null,

    error: actionError,

    pendingAction,

    isInitializing,
    isAuthenticated,
    isAnonymous,
    isUnavailable,
    isSubmitting,
    isBusy,

    login,
    register,
    logout,
    refreshSession,
    clearError,
  };
}