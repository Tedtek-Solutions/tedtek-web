import { createStore } from "zustand/vanilla";

import {
  AuthApiError,
  getCurrentCustomer,
  loginCustomer,
  registerCustomer,
  logoutCustomer,
} from "@/api/auth/auth.api";

import type {
  Customer,
} from "@/api/auth/auth.contract";

import type {
  AuthAction,
  AuthApi,
  AuthState,
} from "../types";

const defaultAuthApi: AuthApi = {
  getCurrentCustomer,
  loginCustomer,
  registerCustomer,
  logoutCustomer,
};

function getErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (error instanceof AuthApiError) {
    return error.message;
  }

  return fallback;
}

export function createAuthStore(
  api: AuthApi = defaultAuthApi,
) {
  return createStore<AuthState>()((set, get) => {
    function beginAction(
      action: AuthAction,
    ): void {
      const { session, pendingAction } = get();

      if (
        pendingAction ||
        session.status === "checking"
      ) {
        throw new Error(
          "An authentication request is already in progress.",
        );
      }

      set({
        pendingAction: action,
        actionError: null,
      });
    }

    async function authenticate(
      action: "login" | "register",
      request: () => Promise<Customer>,
    ): Promise<Customer> {
      beginAction(action);

      try {
        const customer = await request();

        set({
          session: {
            status: "authenticated",
            customer,
          },

          pendingAction: null,
          actionError: null,
        });

        return customer;
      } catch (error: unknown) {
        set({
          pendingAction: null,

          actionError: getErrorMessage(
            error,
            action === "login"
              ? "Unable to sign in. Please try again."
              : "Unable to create your account. Please try again.",
          ),
        });

        throw error;
      }
    }

    return {
      session: {
        status: "idle",
        customer: null,
      },

      pendingAction: null,

      actionError: null,

      initialize: async () => {
        if (get().session.status !== "idle") {
          return;
        }

        await get().refreshSession();
      },

      refreshSession: async () => {
        const { session, pendingAction } = get();

        if (
          session.status === "checking" ||
          pendingAction
        ) {
          return;
        }

        set({
          session: {
            status: "checking",
            customer: null,
          },
        });

        try {
          const customer =
            await api.getCurrentCustomer();

          if (customer) {
            set({
              session: {
                status: "authenticated",
                customer,
              },
            });

            return;
          }

          set({
            session: {
              status: "anonymous",
              customer: null,
            },
          });
        } catch (error: unknown) {
          set({
            session: {
              status: "unavailable",
              customer: null,

              message: getErrorMessage(
                error,
                "Unable to verify your session. Please try again.",
              ),
            },
          });
        }
      },

      login: (input) => {
        return authenticate(
          "login",
          () => api.loginCustomer(input),
        );
      },

      register: (input) => {
        return authenticate(
          "register",
          () => api.registerCustomer(input),
        );
      },

      logout: async () => {
        beginAction("logout");

        try {
          await api.logoutCustomer();

          set({
            session: {
              status: "anonymous",
              customer: null,
            },

            pendingAction: null,
            actionError: null,
          });
        } catch (error: unknown) {
          set({
            pendingAction: null,

            actionError: getErrorMessage(
              error,
              "Unable to log out. Please try again.",
            ),
          });

          throw error;
        }
      },

      clearError: () => {
        set({
          actionError: null,
        });
      },
    };
  });
}

export const authStore = createAuthStore();