import {
  authErrorSchema,
  authResponseSchema,
  loginSchema,
  registerSchema,
  logoutResponseSchema,
  type Customer,
  type LoginInput,
  type RegisterInput,
} from "./auth.contract";

export class AuthApiError extends Error {
  constructor(
    public readonly status: number,

    message: string,
  ) {
    super(message);

    this.name = "AuthApiError";
  }
}

async function authRequest(
  path: string,

  method: "GET" | "POST",

  payload?: unknown,
): Promise<unknown> {
  const response = await fetch(
    path,
    {
      method,

      credentials: "same-origin",

      headers:
        payload !== undefined
          ? {
              "Content-Type":
                "application/json",
            }
          : undefined,

      body:
        payload !== undefined
          ? JSON.stringify(payload)
          : undefined,

      cache: "no-store",
    },
  );

  const body: unknown =
    await response.json().catch(() => null);

  if (!response.ok) {
    const error =
      authErrorSchema.safeParse(body);

    throw new AuthApiError(
      response.status,

      error.success
        ? error.data.message
        : "Authentication request failed.",
    );
  }

  return body;
}

export async function registerCustomer(
  input: RegisterInput,
): Promise<Customer> {
  const payload = registerSchema.parse(input);

  const body = await authRequest(
    "/api/auth/register",
    "POST",
    payload,
  );

  const result = authResponseSchema.parse(body);

  return result.data.customer;
}

export async function loginCustomer(
  input: LoginInput,
): Promise<Customer> {
  const payload = loginSchema.parse(input);

  const body = await authRequest(
    "/api/auth/login",
    "POST",
    payload,
  );

  const result = authResponseSchema.parse(body);

  return result.data.customer;
}

export async function getCurrentCustomer():
  Promise<Customer | null> {
  try {
    const body = await authRequest(
      "/api/auth/me",
      "GET",
    );

    const result =
      authResponseSchema.parse(body);

    return result.data.customer;
  } catch (error: unknown) {
    if (
      error instanceof AuthApiError &&
      error.status === 401
    ) {
      return null;
    }

    throw error;
  }
}

export async function logoutCustomer():
  Promise<void> {
  const body = await authRequest(
    "/api/auth/logout",
    "POST",
  );

  logoutResponseSchema.parse(body);
}