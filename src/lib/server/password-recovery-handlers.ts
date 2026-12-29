import "server-only";

import {
  NextResponse,
  type NextRequest,
} from "next/server";

import {
  forgotPasswordSchema,
  resetPasswordSchema,
  passwordRecoveryResponseSchema,
} from "@/api/auth/password-recovery.contract";

import {
  AuthRouteError,
  authErrorResponse,
} from "./auth-error";

import { assertTrustedOrigin } from "./csrf";
import { readJsonBody } from "./read-json-body";
import { wpfRequest } from "./wpf-client";

const responseHeaders = {
  "Cache-Control": "no-store",
};

export async function handleForgotPassword(
  request: NextRequest,
) {
  try {
    assertTrustedOrigin(request);

    const body = await readJsonBody(
      request,
      1024,
    );

    const payload =
      forgotPasswordSchema.safeParse(body);

    if (!payload.success) {
      throw new AuthRouteError(
        400,
        "Enter a valid email address.",
      );
    }

    const response = await wpfRequest(
      "/v1/auth/forgot-password",
      {
        method: "POST",
        body: payload.data,
      },
    );

    const result =
      passwordRecoveryResponseSchema.safeParse(
        response,
      );

    if (!result.success) {
      throw new AuthRouteError(
        502,
        "An invalid recovery response was received.",
      );
    }

    return NextResponse.json(
      {
        success: true,

        message:
          "If an account exists with this email address, you will receive a password reset link shortly.",

        data: null,
      },
      {
        status: 202,
        headers: responseHeaders,
      },
    );
  } catch (error: unknown) {
    return authErrorResponse(error);
  }
}

export async function handleResetPassword(
  request: NextRequest,
) {
  try {
    assertTrustedOrigin(request);

    const body = await readJsonBody(
      request,
      2048,
    );

    const payload =
      resetPasswordSchema.safeParse(body);

    if (!payload.success) {
      throw new AuthRouteError(
        400,
        "Check your password and reset link.",
      );
    }

    let response: unknown;

    try {
      response = await wpfRequest(
        "/v1/auth/reset-password",
        {
          method: "POST",
          body: payload.data,
        },
      );
    } catch (error: unknown) {
      if (
        error instanceof AuthRouteError &&
        error.status === 400
      ) {
        throw new AuthRouteError(
          400,
          "This password reset link is invalid or has expired.",
        );
      }

      throw error;
    }

    const result =
      passwordRecoveryResponseSchema.safeParse(
        response,
      );

    if (!result.success) {
      throw new AuthRouteError(
        502,
        "An invalid password reset response was received.",
      );
    }

    return NextResponse.json(
      {
        success: true,

        message:
          "Your password has been reset successfully. Please sign in with your new password.",

        data: null,
      },
      {
        status: 200,
        headers: responseHeaders,
      },
    );
  } catch (error: unknown) {
    return authErrorResponse(error);
  }
}