import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  forgotPassword,
  resetPassword,
  PasswordRecoveryApiError,
} from "@/api/auth/password-recovery.api";

import {
  resetPasswordFormSchema,
} from "@/api/auth/password-recovery.contract";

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

describe("Password recovery API client", () => {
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
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("forgotPassword", () => {
    it("requests password recovery", async () => {
      respond(forgotResponse, 202);

      await expect(
        forgotPassword({ email }),
      ).resolves.toEqual(forgotResponse);

      expect(fetchMock).toHaveBeenCalledWith(
        "/api/auth/forgot-password",

        expect.objectContaining({
          method: "POST",

          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },

          body: JSON.stringify({ email }),

          cache: "no-store",
          credentials: "same-origin",
          redirect: "error",
        }),
      );
    });

    it("normalizes email addresses", async () => {
      respond(forgotResponse, 202);

      await forgotPassword({
        email: " CUSTOMER@EXAMPLE.COM ",
      });

      expect(fetchMock).toHaveBeenCalledWith(
        "/api/auth/forgot-password",

        expect.objectContaining({
          body: JSON.stringify({ email }),
        }),
      );
    });

    it("rejects invalid emails before sending a request", async () => {
      await expect(
        forgotPassword({
          email: "invalid",
        }),
      ).rejects.toMatchObject({
        status: 400,
      });

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("forwards the abort signal", async () => {
      respond(forgotResponse, 202);

      const controller = new AbortController();

      await forgotPassword(
        { email },
        controller.signal,
      );

      expect(fetchMock).toHaveBeenCalledWith(
        expect.anything(),

        expect.objectContaining({
          signal: controller.signal,
        }),
      );
    });

    it("handles rate limiting", async () => {
      respond({}, 429);

      await expect(
        forgotPassword({ email }),
      ).rejects.toMatchObject({
        status: 429,
      });
    });

    it("handles forbidden requests", async () => {
      respond({}, 403);

      await expect(
        forgotPassword({ email }),
      ).rejects.toMatchObject({
        status: 403,
      });
    });

    it("rejects unexpected success status codes", async () => {
      respond(forgotResponse, 200);

      await expect(
        forgotPassword({ email }),
      ).rejects.toMatchObject({
        status: 502,
      });
    });

    it("rejects malformed response envelopes", async () => {
      respond(
        {
          success: true,
        },
        202,
      );

      await expect(
        forgotPassword({ email }),
      ).rejects.toBeInstanceOf(
        PasswordRecoveryApiError,
      );
    });

    it("rejects responses containing account details", async () => {
      respond(
        {
          ...forgotResponse,
          data: { email },
        },
        202,
      );

      await expect(
        forgotPassword({ email }),
      ).rejects.toMatchObject({
        status: 502,
      });
    });

    it("propagates network failures", async () => {
      fetchMock.mockRejectedValueOnce(
        new Error("Network unavailable"),
      );

      await expect(
        forgotPassword({ email }),
      ).rejects.toThrow("Network unavailable");
    });
  });

  describe("resetPassword", () => {
    it("resets a password", async () => {
      respond(resetResponse);

      await expect(
        resetPassword({ token, password }),
      ).resolves.toEqual(resetResponse);

      expect(fetchMock).toHaveBeenCalledWith(
        "/api/auth/reset-password",

        expect.objectContaining({
          method: "POST",

          body: JSON.stringify({
            token,
            password,
          }),

          cache: "no-store",
          credentials: "same-origin",
          redirect: "error",
        }),
      );
    });

    it("rejects malformed reset tokens", async () => {
      await expect(
        resetPassword({
          token: "invalid",
          password,
        }),
      ).rejects.toMatchObject({
        status: 400,
      });

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([14, 129])(
      "rejects passwords with %i characters",
      async (length) => {
        await expect(
          resetPassword({
            token,
            password: "a".repeat(length),
          }),
        ).rejects.toMatchObject({
          status: 400,
        });

        expect(fetchMock).not.toHaveBeenCalled();
      },
    );

    it("handles expired reset links", async () => {
      respond({}, 400);

      await expect(
        resetPassword({ token, password }),
      ).rejects.toMatchObject({
        status: 400,

        message:
          "This password reset link is invalid or has expired.",
      });
    });

    it("handles rate limiting", async () => {
      respond({}, 429);

      await expect(
        resetPassword({ token, password }),
      ).rejects.toMatchObject({
        status: 429,
      });
    });

    it("handles service unavailability", async () => {
      respond({}, 503);

      await expect(
        resetPassword({ token, password }),
      ).rejects.toMatchObject({
        status: 503,
      });
    });

    it("rejects unexpected success status codes", async () => {
      respond(resetResponse, 202);

      await expect(
        resetPassword({ token, password }),
      ).rejects.toMatchObject({
        status: 502,
      });
    });

    it("rejects unsuccessful reset confirmations", async () => {
      respond({
        ...resetResponse,
        success: false,
      });

      await expect(
        resetPassword({ token, password }),
      ).rejects.toMatchObject({
        status: 502,
      });
    });

    it("rejects invalid JSON responses", async () => {
      fetchMock.mockResolvedValueOnce(
        new Response("invalid-json", {
          status: 200,
        }),
      );

      await expect(
        resetPassword({ token, password }),
      ).rejects.toMatchObject({
        status: 502,
      });
    });

    it("forwards the abort signal", async () => {
      respond(resetResponse);

      const controller = new AbortController();

      await resetPassword(
        { token, password },
        controller.signal,
      );

      expect(fetchMock).toHaveBeenCalledWith(
        expect.anything(),

        expect.objectContaining({
          signal: controller.signal,
        }),
      );
    });

    it("propagates network failures", async () => {
      fetchMock.mockRejectedValueOnce(
        new Error("Network unavailable"),
      );

      await expect(
        resetPassword({ token, password }),
      ).rejects.toThrow("Network unavailable");
    });
  });

  describe("Password confirmation", () => {
    it("accepts matching passwords", () => {
      const result =
        resetPasswordFormSchema.safeParse({
          password,
          confirmPassword: password,
        });

      expect(result.success).toBe(true);
    });

    it("rejects mismatched passwords", () => {
      const result =
        resetPasswordFormSchema.safeParse({
          password,
          confirmPassword:
            "A-different-password-2026!",
        });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              path: ["confirmPassword"],
              message: "Passwords do not match.",
            }),
          ]),
        );
      }
    });

    it("rejects empty password confirmation", () => {
      const result =
        resetPasswordFormSchema.safeParse({
          password,
          confirmPassword: "",
        });

      expect(result.success).toBe(false);
    });
  });
});