import "server-only";

import { AuthRouteError } from "./auth-error";

export function assertTrustedOrigin(
  request: Request,
): void {
  const configuredOrigin =
    process.env.APP_ORIGIN;

  if (!configuredOrigin) {
    throw new AuthRouteError(
      503,
      "Authentication is temporarily unavailable.",
    );
  }

  let trustedOrigin: string;

  try {
    trustedOrigin = new URL(
      configuredOrigin,
    ).origin;
  } catch {
    throw new AuthRouteError(
      503,
      "Authentication is temporarily unavailable.",
    );
  }

  const requestOrigin =
    request.headers.get("origin");

  if (requestOrigin !== trustedOrigin) {
    throw new AuthRouteError(
      403,
      "Request origin is not allowed.",
    );
  }
}