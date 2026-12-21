import "server-only";

import type {
  NextRequest,
  NextResponse,
} from "next/server";

export const SESSION_COOKIE_NAME =
  "tedtek_session";

const cookieOptions = {
  httpOnly: true,

  secure:
    process.env.NODE_ENV === "production",

  sameSite: "lax" as const,

  path: "/",
};

export function getSessionToken(
  request: NextRequest,
): string | null {
  const token = request.cookies.get(
    SESSION_COOKIE_NAME,
  )?.value;

  if (
    !token ||
    !/^[A-Za-z0-9_-]{43}$/.test(token)
  ) {
    return null;
  }

  return token;
}

export function setSessionCookie(
  response: NextResponse,
  token: string,
  expiresAt: string,
): void {
  response.cookies.set(
    SESSION_COOKIE_NAME,
    token,
    {
      ...cookieOptions,

      expires: new Date(expiresAt),
    },
  );
}

export function clearSessionCookie(
  response: NextResponse,
): void {
  response.cookies.set(
    SESSION_COOKIE_NAME,
    "",
    {
      ...cookieOptions,

      expires: new Date(0),

      maxAge: 0,
    },
  );
}