import {
  forgotPasswordSchema,
  resetPasswordSchema,
  passwordRecoveryResponseSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
  type PasswordRecoveryResponse,
} from "./password-recovery.contract";

export class PasswordRecoveryApiError
  extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);

    this.name = "PasswordRecoveryApiError";
  }
}

type RecoveryEndpoint =
  | "/api/auth/forgot-password"
  | "/api/auth/reset-password";

async function recoveryRequest(
  endpoint: RecoveryEndpoint,
  body: ForgotPasswordInput | ResetPasswordInput,
  signal?: AbortSignal,
): Promise<PasswordRecoveryResponse> {
  const response = await fetch(endpoint, {
    method: "POST",

    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },

    credentials: "same-origin",

    cache: "no-store",

    redirect: "error",

    body: JSON.stringify(body),

    signal,
  });

  if (!response.ok) {
    switch (response.status) {
      case 400:
        throw new PasswordRecoveryApiError(
          400,
          endpoint === "/api/auth/reset-password"
            ? "This password reset link is invalid or has expired."
            : "Enter a valid email address.",
        );

      case 403:
        throw new PasswordRecoveryApiError(
          403,
          "Unable to process this request.",
        );

      case 429:
        throw new PasswordRecoveryApiError(
          429,
          "Too many requests. Please try again later.",
        );

      default:
        throw new PasswordRecoveryApiError(
          response.status,
          "Password recovery is temporarily unavailable.",
        );
    }
  }

  const expectedStatus =
    endpoint === "/api/auth/forgot-password"
      ? 202
      : 200;

  if (response.status !== expectedStatus) {
    throw new PasswordRecoveryApiError(
      502,
      "An unexpected recovery response was received.",
    );
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new PasswordRecoveryApiError(
      502,
      "An invalid recovery response was received.",
    );
  }

  const result =
    passwordRecoveryResponseSchema.safeParse(
      data,
    );

  if (!result.success) {
    throw new PasswordRecoveryApiError(
      502,
      "An invalid recovery response was received.",
    );
  }

  return result.data;
}

export async function forgotPassword(
  input: ForgotPasswordInput,
  signal?: AbortSignal,
): Promise<PasswordRecoveryResponse> {
  const result =
    forgotPasswordSchema.safeParse(input);

  if (!result.success) {
    throw new PasswordRecoveryApiError(
      400,
      "Enter a valid email address.",
    );
  }

  return recoveryRequest(
    "/api/auth/forgot-password",
    result.data,
    signal,
  );
}

export async function resetPassword(
  input: ResetPasswordInput,
  signal?: AbortSignal,
): Promise<PasswordRecoveryResponse> {
  const result =
    resetPasswordSchema.safeParse(input);

  if (!result.success) {
    throw new PasswordRecoveryApiError(
      400,
      "Check your password and reset link.",
    );
  }

  return recoveryRequest(
    "/api/auth/reset-password",
    result.data,
    signal,
  );
}