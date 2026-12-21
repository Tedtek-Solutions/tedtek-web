import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  registerCustomer,
  loginCustomer,
  getCurrentCustomer,
  logoutCustomer,
  AuthApiError,
} from "@/api/auth/auth.api";

import {
  validRegistration,
  validLogin,
  validCustomer,
  validAuthResponse,
  validLogoutResponse,
} from "../fixtures/auth.fixture";

describe("Authentication API client", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();

    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("registers a customer successfully", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(validAuthResponse, {
        status: 201,
      }),
    );

    await expect(
      registerCustomer(validRegistration),
    ).resolves.toEqual(validCustomer);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/register",

      expect.objectContaining({
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      }),
    );
  });

  it("logs in a customer successfully", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(validAuthResponse),
    );

    await expect(
      loginCustomer(validLogin),
    ).resolves.toEqual(validCustomer);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/login",

      expect.objectContaining({
        method: "POST",
        credentials: "same-origin",
      }),
    );
  });

  it("rejects invalid input before making a request", async () => {
    await expect(
      loginCustomer({
        ...validLogin,
        password: "",
      }),
    ).rejects.toThrow();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns the authenticated customer", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(validAuthResponse),
    );

    await expect(
      getCurrentCustomer(),
    ).resolves.toEqual(validCustomer);
  });

  it("returns null for an unauthenticated customer", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          success: false,
          message: "Authentication required.",
        },
        {
          status: 401,
        },
      ),
    );

    await expect(
      getCurrentCustomer(),
    ).resolves.toBeNull();
  });

  it("does not treat backend outages as unauthenticated sessions", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          success: false,
          message: "Service unavailable.",
        },
        {
          status: 502,
        },
      ),
    );

    await expect(
      getCurrentCustomer(),
    ).rejects.toBeInstanceOf(AuthApiError);
  });

  it("logs out the customer", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(validLogoutResponse),
    );

    await expect(
      logoutCustomer(),
    ).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/logout",

      expect.objectContaining({
        method: "POST",
        credentials: "same-origin",
      }),
    );
  });

  it("rejects invalid authentication responses", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        success: true,
        data: {},
      }),
    );

    await expect(
      loginCustomer(validLogin),
    ).rejects.toThrow();
  });
});