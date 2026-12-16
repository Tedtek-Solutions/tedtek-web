import "server-only";

import { AuthRouteError } from "./auth-error";

interface WpfRequestOptions {
  method: "GET" | "POST" | "PUT" | "DELETE";

  body?: unknown;

  token?: string;
}

export async function wpfRequest(
  path: string,
  options: WpfRequestOptions,
): Promise<unknown> {
  const backendUrl =
    process.env.WPF_API_URL;

  if (!backendUrl) {
    throw new AuthRouteError(
      503,
      "The service is temporarily unavailable.",
    );
  }

  const headers = new Headers({
    Accept: "application/json",
  });

  if (options.body !== undefined) {
    headers.set(
      "Content-Type",
      "application/json",
    );
  }

  if (options.token) {
    headers.set(
      "Authorization",
      `Bearer ${options.token}`,
    );
  }

  let response: Response;

  try {
    if (!path.startsWith("/v1/")) {
      throw new Error("Invalid backend path.");
    }

    response = await fetch(
      new URL(path, backendUrl),
      {
        method: options.method,

        headers,

        body:
          options.body !== undefined
            ? JSON.stringify(options.body)
            : undefined,

        cache: "no-store",

        redirect: "error",

        signal: AbortSignal.timeout(15_000),
      },
    );
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.name === "TimeoutError"
    ) {
      throw new AuthRouteError(
        504,
        "The service took too long to respond.",
      );
    }

    throw new AuthRouteError(
      502,
      "Unable to connect to the service.",
    );
  }

  if (!response.ok) {
    switch (response.status) {
      case 400:
        throw new AuthRouteError(
          400,
          "Please check the information provided.",
        );

      case 401:
        throw new AuthRouteError(
          401,
          "Authentication failed.",
        );

      case 403:
        throw new AuthRouteError(
          403,
          "Access denied.",
        );

      case 404:
        throw new AuthRouteError(
          404,
          "The requested resource was not found.",
        );

      case 409:
        throw new AuthRouteError(
          409,
          "This account or resource already exists.",
        );

      case 429:
        throw new AuthRouteError(
          429,
          "Too many requests. Please try again later.",
        );

      default:
        throw new AuthRouteError(
          502,
          "The service is temporarily unavailable.",
        );
    }
  }

  try {
    const body: unknown =
      await response.json();

    return body;
  } catch {
    throw new AuthRouteError(
      502,
      "An invalid response was received.",
    );
  }
}
