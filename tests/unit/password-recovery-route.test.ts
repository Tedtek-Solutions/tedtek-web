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
  POST as forgotPassword,
} from "@/app/api/auth/forgot-password/route";

import {
  POST as resetPassword,
} from "@/app/api/auth/reset-password/route";

const origin = "http://localhost:3000";

const backendUrl = "http://localhost:4000";

const forgotEndpoint =
  "/api/auth/forgot-password";

const resetEndpoint =
  "/api/auth/reset-password";

const email = "customer@example.com";

const password =
  "A-new-secure-password-2026!";

const token = Buffer.alloc(32, 2)
  .toString("base64url");

const forgotResponse = {
  success: true,

  message:
    "If an account exists with this email address, you will receive a password reset link shortly.",

  data: null,
};

const resetResponse = {
  success: true,

  message:
    "Your password has been reset successfully. Please sign in with your new password.",

  data: null,
};

interface RequestOptions {
  body?: unknown;
  requestOrigin?: string | null;
  contentType?: string;
}

function createRequest(
  endpoint: string,
  {
    body,
    requestOrigin = origin,
    contentType = "application/json",
  }: RequestOptions = {},
): NextRequest {
  const headers = new Headers({
    "Content-Type": contentType,
  });

  if (requestOrigin !== null) {
    headers.set("Origin", requestOrigin);
  }

  return new NextRequest(
    `${origin}${endpoint}`,
    {
      method: "POST",
      headers,

      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined,
    },
  );
}

describe("Password recovery routes", () => {
  const fetchMock = vi.fn<typeof fetch>();

  function respond(
    body: unknown,
    status = 200,
  ) {
    fetchMock.mockResolvedValueOnce(
      Response.json(body, { status }),
    );
  }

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

  describe("Forgot password", () => {
    it("accepts a password recovery request", async () => {
      respond(forgotResponse, 202);

      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          body: { email },
        }),
      );

      expect(response.status).toBe(202);

      expect(await response.json()).toEqual(
        forgotResponse,
      );

      expect(
        response.headers.get("cache-control"),
      ).toBe("no-store");
    });

    it("forwards the request to the correct backend endpoint", async () => {
      respond(forgotResponse, 202);

      await forgotPassword(
        createRequest(forgotEndpoint, {
          body: { email },
        }),
      );

      expect(fetchMock).toHaveBeenCalledWith(
        new URL(
          "/v1/auth/forgot-password",
          backendUrl,
        ),

        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ email }),
          cache: "no-store",
          redirect: "error",
        }),
      );
    });

    it("normalizes email addresses", async () => {
      respond(forgotResponse, 202);

      await forgotPassword(
        createRequest(forgotEndpoint, {
          body: {
            email: " CUSTOMER@EXAMPLE.COM ",
          },
        }),
      );

      expect(fetchMock).toHaveBeenCalledWith(
        expect.anything(),

        expect.objectContaining({
          body: JSON.stringify({ email }),
        }),
      );
    });

    it("rejects untrusted origins", async () => {
      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          requestOrigin: "https://example.com",
          body: { email },
        }),
      );

      expect(response.status).toBe(403);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects missing origins", async () => {
      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          requestOrigin: null,
          body: { email },
        }),
      );

      expect(response.status).toBe(403);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects invalid email addresses", async () => {
      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          body: {
            email: "invalid-email",
          },
        }),
      );

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects missing email addresses", async () => {
      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          body: {},
        }),
      );

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects unexpected request properties", async () => {
      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          body: {
            email,
            customerId: "another-customer",
          },
        }),
      );

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects customer-supplied redirect URLs", async () => {
      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          body: {
            email,
            redirectUrl: "https://example.com",
          },
        }),
      );

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects unsupported content types", async () => {
      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          contentType: "text/plain",
          body: { email },
        }),
      );

      expect(response.status).toBe(415);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects oversized request bodies", async () => {
      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          body: {
            email: "a".repeat(2048),
          },
        }),
      );

      expect(response.status).toBe(413);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("handles backend rate limiting", async () => {
      respond(
        {
          message: "Too many requests.",
        },
        429,
      );

      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          body: { email },
        }),
      );

      expect(response.status).toBe(429);

      expect(
        response.headers.get("cache-control"),
      ).toBe("no-store");
    });

    it("rejects malformed backend responses", async () => {
      respond({
        success: true,
      });

      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          body: { email },
        }),
      );

      expect(response.status).toBe(502);
    });

    it("rejects backend responses containing account data", async () => {
      respond({
        ...forgotResponse,

        data: {
          email,
          token,
        },
      }, 202);

      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          body: { email },
        }),
      );

      expect(response.status).toBe(502);

      const text = await response.text();

      expect(text).not.toContain(token);
      expect(text).not.toContain(email);
    });

    it("prevents account enumeration through backend messages", async () => {
      respond({
        ...forgotResponse,
        message: "This customer exists.",
      }, 202);

      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          body: { email },
        }),
      );

      expect(await response.json()).toEqual(
        forgotResponse,
      );
    });

    it("handles backend connectivity failures", async () => {
      fetchMock.mockRejectedValueOnce(
        new Error("Internal database failure"),
      );

      const response = await forgotPassword(
        createRequest(forgotEndpoint, {
          body: { email },
        }),
      );

      expect(response.status).toBe(502);

      expect(await response.text()).not.toContain(
        "Internal database failure",
      );
    });

    it("does not forward authentication credentials", async () => {
      respond(forgotResponse, 202);

      const request = createRequest(
        forgotEndpoint,
        {
          body: { email },
        },
      );

      request.headers.set(
        "Cookie",
        "tedtek_session=example",
      );

      request.headers.set(
        "Authorization",
        "Bearer example",
      );

      await forgotPassword(request);

      const headers = new Headers(
        fetchMock.mock.calls[0][1]?.headers,
      );

      expect(headers.has("Authorization")).toBe(
        false,
      );

      expect(headers.has("Cookie")).toBe(false);
    });
  });

  describe("Reset password", () => {
    it("resets a password successfully", async () => {
      respond(resetResponse);

      const response = await resetPassword(
        createRequest(resetEndpoint, {
          body: { token, password },
        }),
      );

      expect(response.status).toBe(200);

      expect(await response.json()).toEqual(
        resetResponse,
      );

      expect(
        response.headers.get("cache-control"),
      ).toBe("no-store");
    });

    it("forwards the reset payload correctly", async () => {
      respond(resetResponse);

      await resetPassword(
        createRequest(resetEndpoint, {
          body: { token, password },
        }),
      );

      expect(fetchMock).toHaveBeenCalledWith(
        new URL(
          "/v1/auth/reset-password",
          backendUrl,
        ),

        expect.objectContaining({
          method: "POST",

          body: JSON.stringify({
            token,
            password,
          }),

          cache: "no-store",
          redirect: "error",
        }),
      );
    });

    it("rejects untrusted origins", async () => {
      const response = await resetPassword(
        createRequest(resetEndpoint, {
          requestOrigin: "https://example.com",
          body: { token, password },
        }),
      );

      expect(response.status).toBe(403);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects missing origins", async () => {
      const response = await resetPassword(
        createRequest(resetEndpoint, {
          requestOrigin: null,
          body: { token, password },
        }),
      );

      expect(response.status).toBe(403);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects malformed reset tokens", async () => {
      const response = await resetPassword(
        createRequest(resetEndpoint, {
          body: {
            token: "invalid-token",
            password,
          },
        }),
      );

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects missing passwords", async () => {
      const response = await resetPassword(
        createRequest(resetEndpoint, {
          body: { token },
        }),
      );

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([14, 129])(
      "rejects passwords with %i characters",
      async (length) => {
        const response = await resetPassword(
          createRequest(resetEndpoint, {
            body: {
              token,
              password: "a".repeat(length),
            },
          }),
        );

        expect(response.status).toBe(400);

        expect(fetchMock).not.toHaveBeenCalled();
      },
    );

    it.each([15, 128])(
      "accepts passwords with %i characters",
      async (length) => {
        respond(resetResponse);

        const response = await resetPassword(
          createRequest(resetEndpoint, {
            body: {
              token,
              password: "a".repeat(length),
            },
          }),
        );

        expect(response.status).toBe(200);
      },
    );

    it("rejects customer identity manipulation", async () => {
      const response = await resetPassword(
        createRequest(resetEndpoint, {
          body: {
            token,
            password,
            customerId: "another-customer",
          },
        }),
      );

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects password confirmation in API payloads", async () => {
      const response = await resetPassword(
        createRequest(resetEndpoint, {
          body: {
            token,
            password,
            confirmPassword: password,
          },
        }),
      );

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects oversized request bodies", async () => {
      const response = await resetPassword(
        createRequest(resetEndpoint, {
          body: {
            token,
            password: "a".repeat(4096),
          },
        }),
      );

      expect(response.status).toBe(413);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("handles invalid or expired reset links", async () => {
      respond(
        {
          message: "Token expired.",
        },
        400,
      );

      const response = await resetPassword(
        createRequest(resetEndpoint, {
          body: { token, password },
        }),
      );

      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        success: false,

        message:
          "This password reset link is invalid or has expired.",
      });
    });

    it("handles rate limiting", async () => {
      respond({}, 429);

      const response = await resetPassword(
        createRequest(resetEndpoint, {
          body: { token, password },
        }),
      );

      expect(response.status).toBe(429);
    });

    it("rejects malformed backend responses", async () => {
      respond({
        success: true,
        data: null,
      });

      const response = await resetPassword(
        createRequest(resetEndpoint, {
          body: { token, password },
        }),
      );

      expect(response.status).toBe(502);
    });

    it("rejects unsuccessful reset confirmations", async () => {
      respond({
        ...resetResponse,
        success: false,
      });

      const response = await resetPassword(
        createRequest(resetEndpoint, {
          body: { token, password },
        }),
      );

      expect(response.status).toBe(502);
    });

    it("does not expose sensitive information", async () => {
      respond(resetResponse);

      const response = await resetPassword(
        createRequest(resetEndpoint, {
          body: { token, password },
        }),
      );

      const text = await response.text();

      expect(text).not.toContain(token);
      expect(text).not.toContain(password);
      expect(text).not.toContain(email);

      expect(
        response.headers.get("set-cookie"),
      ).toBeNull();
    });

    it("handles backend connectivity failures", async () => {
      fetchMock.mockRejectedValueOnce(
        new Error("Internal connection failure"),
      );

      const response = await resetPassword(
        createRequest(resetEndpoint, {
          body: { token, password },
        }),
      );

      expect(response.status).toBe(502);

      expect(await response.text()).not.toContain(
        "Internal connection failure",
      );
    });
  });
});