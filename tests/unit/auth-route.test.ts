import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { NextRequest } from "next/server";

import {
  POST as register,
} from "@/app/api/auth/register/route";

import {
  POST as login,
} from "@/app/api/auth/login/route";

import {
  GET as me,
} from "@/app/api/auth/me/route";

import {
  POST as logout,
} from "@/app/api/auth/logout/route";

import {
  validRegistration,
  validLogin,
  validCustomer,
  validSessionToken,
  validAuthResponse,
  validLogoutResponse,
  createBackendAuthResponse,
} from "../fixtures/auth.fixture";

const origin = "http://localhost:3000";
const backendUrl = "http://localhost:4000";

interface RequestOptions {
  method: "GET" | "POST";
  body?: unknown;
  token?: string;
  origin?: string | null;
}

function createRequest(
  path: string,
  options: RequestOptions,
): NextRequest {
  const headers = new Headers();

  if (options.origin !== null) {
    headers.set(
      "Origin",
      options.origin ?? origin,
    );
  }

  if (options.body !== undefined) {
    headers.set(
      "Content-Type",
      "application/json",
    );
  }

  if (options.token) {
    headers.set(
      "Cookie",
      `tedtek_session=${options.token}`,
    );
  }

  return new NextRequest(
    `${origin}/api/auth/${path}`,
    {
      method: options.method,
      headers,

      body:
        options.body !== undefined
          ? JSON.stringify(options.body)
          : undefined,
    },
  );
}

describe("Authentication routes", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();

    vi.stubGlobal("fetch", fetchMock);

    vi.stubEnv("APP_ORIGIN", origin);

    vi.stubEnv("WPF_API_URL", backendUrl);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("registers a customer and issues a session cookie", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        createBackendAuthResponse(),
        { status: 201 },
      ),
    );

    const response = await register(
      createRequest("register", {
        method: "POST",
        body: validRegistration,
      }),
    );

    expect(response.status).toBe(201);

    expect(
      response.cookies.get("tedtek_session")
        ?.value,
    ).toBe(validSessionToken);
  });

  it("stores the session in an HTTP-only cookie", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        createBackendAuthResponse(),
      ),
    );

    const response = await login(
      createRequest("login", {
        method: "POST",
        body: validLogin,
      }),
    );

    expect(response.status).toBe(200);

    const cookie = response.cookies.get(
      "tedtek_session",
    );

    expect(cookie).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });

    expect(
      response.headers.get("Cache-Control"),
    ).toBe("no-store");
  });

  it("never exposes the session token in the JSON response", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        createBackendAuthResponse(),
      ),
    );

    const response = await login(
      createRequest("login", {
        method: "POST",
        body: validLogin,
      }),
    );

    const body: unknown = await response.json();

    expect(body).toEqual({
      success: true,
      message: "Logged in successfully.",

      data: {
        customer: validCustomer,
      },
    });

    expect(JSON.stringify(body)).not.toContain(
      validSessionToken,
    );
  });

  it("rejects invalid registration details", async () => {
    const response = await register(
      createRequest("register", {
        method: "POST",

        body: {
          ...validRegistration,
          password: "short",
        },
      }),
    );

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects cross-origin login requests", async () => {
    const response = await login(
      createRequest("login", {
        method: "POST",
        body: validLogin,
        origin: "https://untrusted.example",
      }),
    );

    expect(response.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects login requests without an Origin header", async () => {
    const response = await login(
      createRequest("login", {
        method: "POST",
        body: validLogin,
        origin: null,
      }),
    );

    expect(response.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects expired sessions returned by the backend", async () => {
    const backendResponse =
      createBackendAuthResponse();

    backendResponse.data.session.expiresAt =
      new Date(Date.now() - 1000).toISOString();

    fetchMock.mockResolvedValueOnce(
      Response.json(backendResponse),
    );

    const response = await login(
      createRequest("login", {
        method: "POST",
        body: validLogin,
      }),
    );

    expect(response.status).toBe(502);

    expect(
      response.cookies.get("tedtek_session"),
    ).toBeUndefined();
  });

  it("retrieves the authenticated customer using the session cookie", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(validAuthResponse),
    );

    const response = await me(
      createRequest("me", {
        method: "GET",
        token: validSessionToken,
      }),
    );

    expect(response.status).toBe(200);

    const [url, options] =
      fetchMock.mock.calls[0];

    expect(String(url)).toBe(
      `${backendUrl}/v1/auth/me`,
    );

    expect(
      new Headers(options?.headers).get(
        "Authorization",
      ),
    ).toBe(`Bearer ${validSessionToken}`);
  });

  it("rejects unauthenticated profile requests", async () => {
    const response = await me(
      createRequest("me", {
        method: "GET",
      }),
    );

    expect(response.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("clears invalid or expired session cookies", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          message: "Invalid session.",
        },
        {
          status: 401,
        },
      ),
    );

    const response = await me(
      createRequest("me", {
        method: "GET",
        token: validSessionToken,
      }),
    );

    expect(response.status).toBe(401);

    expect(
      response.cookies.get("tedtek_session")
        ?.value,
    ).toBe("");
  });

  it("revokes the backend session and clears the cookie", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(validLogoutResponse),
    );

    const response = await logout(
      createRequest("logout", {
        method: "POST",
        token: validSessionToken,
      }),
    );

    expect(response.status).toBe(200);

    expect(
      response.cookies.get("tedtek_session")
        ?.value,
    ).toBe("");

    const [url, options] =
      fetchMock.mock.calls[0];

    expect(String(url)).toBe(
      `${backendUrl}/v1/auth/logout`,
    );

    expect(
      new Headers(options?.headers).get(
        "Authorization",
      ),
    ).toBe(`Bearer ${validSessionToken}`);
  });

  it("rejects cross-origin logout requests", async () => {
    const response = await logout(
      createRequest("logout", {
        method: "POST",
        token: validSessionToken,
        origin: "https://untrusted.example",
      }),
    );

    expect(response.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("allows logout when a session is already expired", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          message: "Invalid session.",
        },
        {
          status: 401,
        },
      ),
    );

    const response = await logout(
      createRequest("logout", {
        method: "POST",
        token: validSessionToken,
      }),
    );

    expect(response.status).toBe(200);

    expect(
      response.cookies.get("tedtek_session")
        ?.value,
    ).toBe("");
  });

  it("does not report successful logout when backend revocation fails", async () => {
    fetchMock.mockRejectedValueOnce(
      new Error("Backend unavailable"),
    );

    const response = await logout(
      createRequest("logout", {
        method: "POST",
        token: validSessionToken,
      }),
    );

    expect(response.status).toBe(502);

    expect(
      response.cookies.get("tedtek_session"),
    ).toBeUndefined();
  });
});