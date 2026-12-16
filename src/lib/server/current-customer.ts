import "server-only";

import { cookies } from "next/headers";

import {
  authResponseSchema,
  type Customer,
} from "@/api/auth/auth.contract";

import {
  SESSION_COOKIE_NAME,
} from "./auth-cookie";

import { AuthRouteError } from "./auth-error";
import { wpfRequest } from "./wpf-client";

export async function getServerCustomer():
  Promise<Customer | null> {
  const cookieStore = await cookies();

  const token = cookieStore.get(
    SESSION_COOKIE_NAME,
  )?.value;

  if (
    !token ||
    !/^[A-Za-z0-9_-]{43}$/.test(token)
  ) {
    return null;
  }

  try {
    const response = await wpfRequest(
      "/v1/auth/me",
      {
        method: "GET",
        token,
      },
    );

    const result =
      authResponseSchema.safeParse(response);

    if (!result.success) {
      throw new AuthRouteError(
        502,
        "Unable to verify your session.",
      );
    }

    return result.data.data.customer;
  } catch (error: unknown) {
    if (
      error instanceof AuthRouteError &&
      error.status === 401
    ) {
      return null;
    }

    throw error;
  }
}