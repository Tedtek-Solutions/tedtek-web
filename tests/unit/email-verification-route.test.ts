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
  POST as requestVerification,
} from "@/app/api/auth/request-email-verification/route";

import {
  POST as verifyEmail,
} from "@/app/api/auth/verify-email/route";

import {
  validSessionToken,
} from "../fixtures/auth.fixture";

const origin = "http://localhost:3000";
const backendUrl = "http://localhost:4000";

const verificationToken = Buffer.alloc(32, 2)
  .toString("base64url");

const requestEndpoint =
  "/api/auth/request-email-verification";

const verifyEndpoint =
  "/api/auth/verify-email";

interface RequestOptions {
  authenticated?: boolean;
  requestOrigin?: string | null;
  body?: unknown;
}

function createRequest(
  endpoint: string,
  {
    authenticated = true,
    requestOrigin = origin,
    body,
  }: RequestOptions = {},
): NextRequest {
  const headers = new Headers({
    "Content-Type": "application/json",
  });

  if (requestOrigin !== null) {
    headers.set("Origin", requestOrigin);
  }

  if (authenticated) {
    headers.set(
      "Cookie",
      `tedtek_session=${validSessionToken}`,
    );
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

describe("Email verification routes", () => {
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

  describe("Request verification email", () => {
    it("requests a verification email", async () => {
      respond({
        success: true,
        message: "Verification email sent.",

        data: {
          alreadyVerified: false,
        },
      });

      const response = await requestVerification(
        createRequest(requestEndpoint),
      );

      expect(response.status).toBe(200);

      expect(await response.json()).toMatchObject({
        success: true,

        data: {
          alreadyVerified: false,
        },
      });

      expect(
        response.headers.get("Cache-Control"),
      ).toBe("no-store");

      const [url, options] =
        fetchMock.mock.calls[0];

      expect(String(url)).toBe(
        `${backendUrl}/v1/auth/request-email-verification`,
      );

      expect(options?.method).toBe("POST");

      expect(
        new Headers(options?.headers).get(
          "Authorization",
        ),
      ).toBe(`Bearer ${validSessionToken}`);
    });

    it("handles already verified customers", async () => {
      respond({
        success: true,
        message: "Your email is already verified.",

        data: {
          alreadyVerified: true,
        },
      });

      const response = await requestVerification(
        createRequest(requestEndpoint),
      );

      expect(response.status).toBe(200);

      expect(await response.json()).toMatchObject({
        data: {
          alreadyVerified: true,
        },
      });
    });

    it("rejects unauthenticated requests", async () => {
      const response = await requestVerification(
        createRequest(requestEndpoint, {
          authenticated: false,
        }),
      );

      expect(response.status).toBe(401);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects untrusted origins", async () => {
      const response = await requestVerification(
        createRequest(requestEndpoint, {
          requestOrigin: "https://untrusted.example",
        }),
      );

      expect(response.status).toBe(403);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects missing origins", async () => {
      const response = await requestVerification(
        createRequest(requestEndpoint, {
          requestOrigin: null,
        }),
      );

      expect(response.status).toBe(403);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects customer-supplied email addresses", async () => {
      const response = await requestVerification(
        createRequest(requestEndpoint, {
          body: {
            email: "another@example.com",
          },
        }),
      );

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("handles expired sessions", async () => {
      respond(
        {
          message: "Invalid session.",
        },
        401,
      );

      const response = await requestVerification(
        createRequest(requestEndpoint),
      );

      expect(response.status).toBe(401);
    });

    it("handles resend rate limits", async () => {
      respond(
        {
          message: "Too many requests.",
        },
        429,
      );

      const response = await requestVerification(
        createRequest(requestEndpoint),
      );

      expect(response.status).toBe(429);
    });

    it("rejects malformed backend responses", async () => {
      respond({
        success: true,
        data: {},
      });

      const response = await requestVerification(
        createRequest(requestEndpoint),
      );

      expect(response.status).toBe(502);
    });

    it("does not expose verification tokens", async () => {
      respond({
        success: true,
        message: "Verification email sent.",

        data: {
          alreadyVerified: false,
          token: verificationToken,
        },
      });

      const response = await requestVerification(
        createRequest(requestEndpoint),
      );

      expect(response.status).toBe(200);

      expect(await response.text()).not.toContain(
        verificationToken,
      );
    });
  });

  describe("Confirm email verification", () => {
    it("verifies a valid token without authentication", async () => {
      respond({
        success: true,
        message: "Email verified successfully.",
        data: null,
      });

      const response = await verifyEmail(
        createRequest(verifyEndpoint, {
          authenticated: false,

          body: {
            token: verificationToken,
          },
        }),
      );

      expect(response.status).toBe(200);

      expect(await response.json()).toEqual({
        success: true,
        message: "Email verified successfully.",
        data: null,
      });

      expect(
        response.headers.get("Cache-Control"),
      ).toBe("no-store");

      const [url, options] =
        fetchMock.mock.calls[0];

      expect(String(url)).toBe(
        `${backendUrl}/v1/auth/verify-email`,
      );

      expect(options?.method).toBe("POST");

      expect(options?.body).toBe(
        JSON.stringify({
          token: verificationToken,
        }),
      );
    });

    it("does not forward session credentials during confirmation", async () => {
      respond({
        success: true,
        message: "Email verified successfully.",
        data: null,
      });

      await verifyEmail(
        createRequest(verifyEndpoint, {
          body: {
            token: verificationToken,
          },
        }),
      );

      const [, options] =
        fetchMock.mock.calls[0];

      expect(
        new Headers(options?.headers).has(
          "Authorization",
        ),
      ).toBe(false);
    });

    it("rejects malformed tokens", async () => {
      const response = await verifyEmail(
        createRequest(verifyEndpoint, {
          body: {
            token: "invalid-token",
          },
        }),
      );

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects missing tokens", async () => {
      const response = await verifyEmail(
        createRequest(verifyEndpoint, {
          body: {},
        }),
      );

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects unexpected verification properties", async () => {
      const response = await verifyEmail(
        createRequest(verifyEndpoint, {
          body: {
            token: verificationToken,
            customerId: "another-customer",
          },
        }),
      );

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects untrusted verification origins", async () => {
      const response = await verifyEmail(
        createRequest(verifyEndpoint, {
          requestOrigin: "https://untrusted.example",

          body: {
            token: verificationToken,
          },
        }),
      );

      expect(response.status).toBe(403);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("handles expired or previously used tokens", async () => {
      respond(
        {
          message: "Expired token.",
        },
        400,
      );

      const response = await verifyEmail(
        createRequest(verifyEndpoint, {
          body: {
            token: verificationToken,
          },
        }),
      );

      expect(response.status).toBe(400);

      expect(await response.json()).toMatchObject({
        success: false,

        message:
          "This verification link is invalid or has expired.",
      });
    });

    it("handles confirmation rate limits", async () => {
      respond(
        {
          message: "Too many requests.",
        },
        429,
      );

      const response = await verifyEmail(
        createRequest(verifyEndpoint, {
          body: {
            token: verificationToken,
          },
        }),
      );

      expect(response.status).toBe(429);
    });

    it("rejects malformed confirmation responses", async () => {
      respond({
        success: true,
        data: {},
      });

      const response = await verifyEmail(
        createRequest(verifyEndpoint, {
          body: {
            token: verificationToken,
          },
        }),
      );

      expect(response.status).toBe(502);
    });

    it("handles backend connectivity failures", async () => {
      fetchMock.mockRejectedValueOnce(
        new TypeError("Private network failure"),
      );

      const response = await verifyEmail(
        createRequest(verifyEndpoint, {
          body: {
            token: verificationToken,
          },
        }),
      );

      expect(response.status).toBe(502);

      expect(await response.text()).not.toContain(
        "Private network failure",
      );
    });
  });
});