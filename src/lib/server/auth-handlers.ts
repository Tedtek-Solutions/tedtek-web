import "server-only";

import {
  NextResponse,
  type NextRequest,
} from "next/server";

import { z } from "zod";

import {
  authResponseSchema,
  customerSchema,
  loginSchema,
  registerSchema,
  logoutResponseSchema,
} from "@/api/auth/auth.contract";

import {
  AuthRouteError,
  authErrorResponse,
} from "./auth-error";

import {
  clearSessionCookie,
  getSessionToken,
  setSessionCookie,
} from "./auth-cookie";

import { assertTrustedOrigin } from "./csrf";
import { wpfRequest } from "./wpf-client";

const MAX_AUTH_REQUEST_BYTES = 8192;

const backendAuthResponseSchema = z.object({
  success: z.literal(true),

  message: z.string(),

  data: z.object({
    customer: customerSchema,

    session: z.object({
      token: z.string().regex(
        /^[A-Za-z0-9_-]{43}$/,
      ),

      expiresAt: z.iso.datetime(),
    }),
  }),
});

type AuthAction = "register" | "login";

const noStoreHeaders = {
  "Cache-Control": "no-store",
};

async function readAuthBody(
  request: Request,
): Promise<unknown> {
  const contentType =
    request.headers
      .get("content-type")
      ?.split(";")[0]
      .trim()
      .toLowerCase();

  if (contentType !== "application/json") {
    throw new AuthRouteError(
      415,
      "Application/json is required.",
    );
  }

  const contentLength = Number(
    request.headers.get("content-length") ?? 0,
  );

  if (contentLength > MAX_AUTH_REQUEST_BYTES) {
    throw new AuthRouteError(
      413,
      "Request is too large.",
    );
  }

  const raw = await request.text();

  if (
    new TextEncoder().encode(raw).length >
    MAX_AUTH_REQUEST_BYTES
  ) {
    throw new AuthRouteError(
      413,
      "Request is too large.",
    );
  }

  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw new AuthRouteError(
      400,
      "Invalid JSON request.",
    );
  }
}

export async function handleAuthentication(
  request: NextRequest,
  action: AuthAction,
) {
  try {
    assertTrustedOrigin(request);

    const body = await readAuthBody(request);

    const schema =
      action === "register"
        ? registerSchema
        : loginSchema;

    const payload = schema.safeParse(body);

    if (!payload.success) {
      throw new AuthRouteError(
        400,
        payload.error.issues[0]?.message ??
          "Invalid authentication information.",
      );
    }

    const backendResponse = await wpfRequest(
      `/v1/auth/${action}`,
      {
        method: "POST",

        body: payload.data,
      },
    );

    const result =
      backendAuthResponseSchema.safeParse(
        backendResponse,
      );

    if (!result.success) {
      throw new AuthRouteError(
        502,
        "An invalid authentication response was received.",
      );
    }

    const { customer, session } =
      result.data.data;

    if (
      new Date(session.expiresAt).getTime() <=
      Date.now()
    ) {
      throw new AuthRouteError(
        502,
        "An invalid session was received.",
      );
    }

    const response = NextResponse.json(
      {
        success: true,

        message:
          action === "register"
            ? "Account created successfully."
            : "Logged in successfully.",

        data: {
          customer,
        },
      },
      {
        status:
          action === "register" ? 201 : 200,

        headers: noStoreHeaders,
      },
    );

    setSessionCookie(
      response,
      session.token,
      session.expiresAt,
    );

    return response;
  } catch (error: unknown) {
    return authErrorResponse(error);
  }
}

export async function handleCurrentCustomer(
  request: NextRequest,
) {
  const token = getSessionToken(request);

  try {
    if (!token) {
      throw new AuthRouteError(
        401,
        "Authentication required.",
      );
    }

    const backendResponse = await wpfRequest(
      "/v1/auth/me",
      {
        method: "GET",
        token,
      },
    );

    const result =
      authResponseSchema.safeParse(
        backendResponse,
      );

    if (!result.success) {
      throw new AuthRouteError(
        502,
        "An invalid customer response was received.",
      );
    }

    return NextResponse.json(
      result.data,
      {
        headers: noStoreHeaders,
      },
    );
  } catch (error: unknown) {
    const response =
      authErrorResponse(error);

    if (response.status === 401) {
      clearSessionCookie(response);
    }

    return response;
  }
}

export async function handleLogout(
  request: NextRequest,
) {
  try {
    assertTrustedOrigin(request);

    const token = getSessionToken(request);

    if (token) {
      try {
        const backendResponse =
          await wpfRequest(
            "/v1/auth/logout",
            {
              method: "POST",
              token,
            },
          );

        const result =
          logoutResponseSchema.safeParse(
            backendResponse,
          );

        if (!result.success) {
          throw new AuthRouteError(
            502,
            "An invalid logout response was received.",
          );
        }
      } catch (error: unknown) {
        if (
          !(error instanceof AuthRouteError) ||
          error.status !== 401
        ) {
          throw error;
        }
      }
    }

    const response = NextResponse.json(
      {
        success: true,

        message: "Logged out successfully.",

        data: null,
      },
      {
        headers: noStoreHeaders,
      },
    );

    clearSessionCookie(response);

    return response;
  } catch (error: unknown) {
    return authErrorResponse(error);
  }
}