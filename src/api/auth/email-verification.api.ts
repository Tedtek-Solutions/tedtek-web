import {
  verifyEmailSchema,
  verifyEmailResponseSchema,
  requestVerificationResponseSchema,
  type RequestVerificationResponse,
  type VerifyEmailResponse,
} from "./email-verification.contract";

export class EmailVerificationApiError
  extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);

    this.name = "EmailVerificationApiError";
  }
}

async function verificationRequest(
  endpoint: string,
  body?: unknown,
): Promise<unknown> {
  const response = await fetch(endpoint, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",

    headers: {
      Accept: "application/json",

      ...(body !== undefined
        ? {
            "Content-Type": "application/json",
          }
        : {}),
    },

    body:
      body !== undefined
        ? JSON.stringify(body)
        : undefined,
  });

  const result: unknown = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    const message =
      result &&
      typeof result === "object" &&
      "message" in result &&
      typeof result.message === "string"
        ? result.message
        : "Unable to complete email verification.";

    throw new EmailVerificationApiError(
      response.status,
      message,
    );
  }

  return result;
}

export async function requestEmailVerification():
  Promise<RequestVerificationResponse> {
  const response = await verificationRequest(
    "/api/auth/request-email-verification",
  );

  const result =
    requestVerificationResponseSchema.safeParse(
      response,
    );

  if (!result.success) {
    throw new EmailVerificationApiError(
      502,
      "The server returned an invalid response.",
    );
  }

  return result.data;
}

export async function verifyEmail(
  token: string,
): Promise<VerifyEmailResponse> {
  const payload = verifyEmailSchema.safeParse({
    token,
  });

  if (!payload.success) {
    throw new EmailVerificationApiError(
      400,
      "This verification link is invalid.",
    );
  }

  const response = await verificationRequest(
    "/api/auth/verify-email",
    payload.data,
  );

  const result =
    verifyEmailResponseSchema.safeParse(
      response,
    );

  if (!result.success) {
    throw new EmailVerificationApiError(
      502,
      "The server returned an invalid response.",
    );
  }

  return result.data;
}