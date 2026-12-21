import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  AuthApiError,
} from "@/api/auth/auth.api";

import type {
  Customer,
} from "@/api/auth/auth.contract";

import type {
  AuthApi,
} from "@/features/auth/types";

import {
  createAuthStore,
} from "@/features/auth/store/auth.store";

import {
  validCustomer,
  validLogin,
  validRegistration,
} from "../fixtures/auth.fixture";

function setup() {
  const api = {
    getCurrentCustomer:
      vi.fn<AuthApi["getCurrentCustomer"]>()
        .mockResolvedValue(null),

    loginCustomer:
      vi.fn<AuthApi["loginCustomer"]>()
        .mockResolvedValue(validCustomer),

    registerCustomer:
      vi.fn<AuthApi["registerCustomer"]>()
        .mockResolvedValue(validCustomer),

    logoutCustomer:
      vi.fn<AuthApi["logoutCustomer"]>()
        .mockResolvedValue(undefined),
  };

  const store = createAuthStore(api);

  return {
    api,
    store,
  };
}

describe("Authentication store", () => {
  it("starts with an uninitialized session", () => {
    const { store } = setup();

    expect(
      store.getState().session,
    ).toEqual({
      status: "idle",
      customer: null,
    });

    expect(
      store.getState().pendingAction,
    ).toBeNull();

    expect(
      store.getState().actionError,
    ).toBeNull();
  });

  it("restores an authenticated customer session", async () => {
    const { api, store } = setup();

    api.getCurrentCustomer
      .mockResolvedValueOnce(validCustomer);

    await store.getState().initialize();

    expect(
      store.getState().session,
    ).toEqual({
      status: "authenticated",
      customer: validCustomer,
    });
  });

  it("identifies anonymous customers", async () => {
    const { store } = setup();

    await store.getState().initialize();

    expect(
      store.getState().session,
    ).toEqual({
      status: "anonymous",
      customer: null,
    });
  });

  it("distinguishes backend outages from anonymous sessions", async () => {
    const { api, store } = setup();

    api.getCurrentCustomer
      .mockRejectedValueOnce(
        new AuthApiError(
          502,
          "Service unavailable.",
        ),
      );

    await store.getState().initialize();

    expect(
      store.getState().session,
    ).toEqual({
      status: "unavailable",
      customer: null,
      message: "Service unavailable.",
    });
  });

  it("can retry failed session checks", async () => {
    const { api, store } = setup();

    api.getCurrentCustomer
      .mockRejectedValueOnce(
        new Error("Network unavailable"),
      )
      .mockResolvedValueOnce(validCustomer);

    await store.getState().initialize();

    await store.getState().refreshSession();

    expect(
      store.getState().session,
    ).toEqual({
      status: "authenticated",
      customer: validCustomer,
    });
  });

  it("prevents duplicate initialization requests", async () => {
    const { api, store } = setup();

    await Promise.all([
      store.getState().initialize(),
      store.getState().initialize(),
      store.getState().initialize(),
    ]);

    expect(
      api.getCurrentCustomer,
    ).toHaveBeenCalledTimes(1);
  });

  it("authenticates a customer after login", async () => {
    const { api, store } = setup();

    await expect(
      store.getState().login(validLogin),
    ).resolves.toEqual(validCustomer);

    expect(
      api.loginCustomer,
    ).toHaveBeenCalledWith(validLogin);

    expect(
      store.getState().session,
    ).toEqual({
      status: "authenticated",
      customer: validCustomer,
    });

    expect(
      store.getState().pendingAction,
    ).toBeNull();
  });

  it("handles failed login attempts", async () => {
    const { api, store } = setup();

    await store.getState().initialize();

    api.loginCustomer
      .mockRejectedValueOnce(
        new AuthApiError(
          401,
          "Invalid email or password.",
        ),
      );

    await expect(
      store.getState().login(validLogin),
    ).rejects.toThrow();

    expect(
      store.getState().session.status,
    ).toBe("anonymous");

    expect(
      store.getState().actionError,
    ).toBe("Invalid email or password.");

    expect(
      store.getState().pendingAction,
    ).toBeNull();
  });

  it("authenticates newly registered customers", async () => {
    const { api, store } = setup();

    await expect(
      store.getState().register(
        validRegistration,
      ),
    ).resolves.toEqual(validCustomer);

    expect(
      api.registerCustomer,
    ).toHaveBeenCalledWith(
      validRegistration,
    );

    expect(
      store.getState().session.status,
    ).toBe("authenticated");
  });

  it("clears authentication after successful logout", async () => {
    const { api, store } = setup();

    await store.getState().login(validLogin);

    await store.getState().logout();

    expect(
      api.logoutCustomer,
    ).toHaveBeenCalledTimes(1);

    expect(
      store.getState().session,
    ).toEqual({
      status: "anonymous",
      customer: null,
    });
  });

  it("preserves authentication when logout fails", async () => {
    const { api, store } = setup();

    await store.getState().login(validLogin);

    api.logoutCustomer
      .mockRejectedValueOnce(
        new AuthApiError(
          502,
          "Service unavailable.",
        ),
      );

    await expect(
      store.getState().logout(),
    ).rejects.toThrow();

    expect(
      store.getState().session,
    ).toEqual({
      status: "authenticated",
      customer: validCustomer,
    });

    expect(
      store.getState().actionError,
    ).toBe("Service unavailable.");

    expect(
      store.getState().pendingAction,
    ).toBeNull();
  });

  it("prevents overlapping authentication operations", async () => {
    const { api, store } = setup();

    let resolveSession!: (
      customer: Customer | null,
    ) => void;

    api.getCurrentCustomer
      .mockReturnValueOnce(
        new Promise<Customer | null>(
          (resolve) => {
            resolveSession = resolve;
          },
        ),
      );

    const initialization =
      store.getState().initialize();

    expect(
      store.getState().session.status,
    ).toBe("checking");

    await expect(
      store.getState().login(validLogin),
    ).rejects.toThrow(
      "An authentication request is already in progress.",
    );

    expect(
      api.loginCustomer,
    ).not.toHaveBeenCalled();

    resolveSession(null);

    await initialization;
  });

  it("clears previous authentication errors", async () => {
    const { api, store } = setup();

    api.loginCustomer
      .mockRejectedValueOnce(
        new AuthApiError(
          401,
          "Invalid credentials.",
        ),
      );

    await expect(
      store.getState().login(validLogin),
    ).rejects.toThrow();

    store.getState().clearError();

    expect(
      store.getState().actionError,
    ).toBeNull();
  });
});