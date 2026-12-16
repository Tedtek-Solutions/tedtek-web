import "server-only";

import { NextResponse } from "next/server";

export class AuthRouteError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);

    this.name = "AuthRouteError";
  }
}

export function authErrorResponse(
  error: unknown,
) {
  const status =
    error instanceof AuthRouteError
      ? error.status
      : 500;

  const message =
    error instanceof AuthRouteError
      ? error.message
      : "An unexpected authentication error occurred.";

  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status,

      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}