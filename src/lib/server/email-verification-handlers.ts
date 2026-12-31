import "server-only";

import {
  NextResponse,
  type NextRequest,
} from "next/server";

import {
  verifyEmailSchema,
  verifyEmailResponseSchema,
  requestVerificationResponseSchema,
} from "@/api/auth/email-verification.contract";

import {
  AuthRouteError,
  authErrorResponse,
} from "./auth-error";

import { getSessionToken } from "./auth-cookie";
import { assertTrustedOrigin } from "./csrf";
import { readJsonBody } from "./read-json-body";
import { wpfRequest } from "./wpf-client";

const responseHeaders = {
  "Cache-Control": "no-store",
};

export async function handleRequestEmailVerification(
  request: NextRequest,
) {
  try {
    assertTrustedOrigin(request);

    const token = getSessionToken(request);

    if (!token) {
      throw new AuthRouteError(
        401,
        "Please sign in to verify your email.",
      );
    }

    const body = await request.text();

    if (body.length > 0) {
      throw new AuthRouteError(
        400,
        "This request does not require a body.",
      );
    }

    const response = await wpfRequest(
      "/v1/auth/request-email-verification",
      {
        method: "POST",
        token,
      },
    );

    const result =
      requestVerificationResponseSchema.safeParse(
        response,
      );

    if (!result.success) {
      throw new AuthRouteError(
        502,
        "An invalid verification response was received.",
      );
    }

    return NextResponse.json(result.data, {
      status: 200,
      headers: responseHeaders,
    });
  } catch (error: unknown) {
    return authErrorResponse(error);
  }
}

export async function handleVerifyEmail(
  request: NextRequest,
) {
  try {
    assertTrustedOrigin(request);

    const body = await readJsonBody(
      request,
      1024,
    );

    const payload = verifyEmailSchema.safeParse(
      body,
    );

    if (!payload.success) {
      throw new AuthRouteError(
        400,
        "This verification link is invalid.",
      );
    }

    const response = await wpfRequest(
      "/v1/auth/verify-email",
      {
        method: "POST",
        body: payload.data,
      },
    );

    const result =
      verifyEmailResponseSchema.safeParse(
        response,
      );

    if (!result.success) {
      throw new AuthRouteError(
        502,
        "An invalid verification response was received.",
      );
    }

    return NextResponse.json(result.data, {
      status: 200,
      headers: responseHeaders,
    });
  } catch (error: unknown) {
    if (
      error instanceof AuthRouteError &&
      error.status === 400
    ) {
      return authErrorResponse(
        new AuthRouteError(
          400,
          "This verification link is invalid or has expired.",
        ),
      );
    }

    return authErrorResponse(error);
  }
}