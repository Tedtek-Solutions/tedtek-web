import "server-only";

import {
  NextResponse,
  type NextRequest,
} from "next/server";

import {
  saveWebsiteDraftSchema,
  websiteDraftQuerySchema,
  websiteDraftResponseSchema,
  websiteDraftListResponseSchema,
} from "@/api/website-drafts/website-draft.contract";

import {
  AuthRouteError,
  authErrorResponse,
} from "./auth-error";

import { getSessionToken } from "./auth-cookie";
import { assertTrustedOrigin } from "./csrf";
import { wpfRequest } from "./wpf-client";

const MAX_REQUEST_BYTES = 64 * 1024;

const noStoreHeaders = {
  "Cache-Control": "no-store",
};

function requireSession(
  request: NextRequest,
): string {
  const token = getSessionToken(request);

  if (!token) {
    throw new AuthRouteError(
      401,
      "Please sign in to manage your websites.",
    );
  }

  return token;
}

async function readRequestBody(
  request: Request,
): Promise<unknown> {
  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    throw new AuthRouteError(
      415,
      "Application/json is required.",
    );
  }

  const contentLength = Number(
    request.headers.get("content-length") ?? 0,
  );

  if (contentLength > MAX_REQUEST_BYTES) {
    throw new AuthRouteError(
      413,
      "Website information is too large.",
    );
  }

  const rawBody = await request.text();

  if (
    new TextEncoder().encode(rawBody).length >
    MAX_REQUEST_BYTES
  ) {
    throw new AuthRouteError(
      413,
      "Website information is too large.",
    );
  }

  try {
    return JSON.parse(rawBody) as unknown;
  } catch {
    throw new AuthRouteError(
      400,
      "Invalid JSON request.",
    );
  }
}

function draftErrorResponse(error: unknown) {
  return authErrorResponse(
    error instanceof AuthRouteError
      ? error
      : new AuthRouteError(
          500,
          "An unexpected website request error occurred.",
        ),
  );
}

export async function handleCreateWebsiteDraft(
  request: NextRequest,
) {
  try {
    assertTrustedOrigin(request);

    const token = requireSession(request);

    const body = await readRequestBody(request);

    const payload =
      saveWebsiteDraftSchema.safeParse(body);

    if (!payload.success) {
      throw new AuthRouteError(
        400,
        "Please check your website information.",
      );
    }

    const backendResponse = await wpfRequest(
      "/v1/website-drafts",
      {
        method: "POST",

        token,

        body: payload.data,
      },
    );

    const result =
      websiteDraftResponseSchema.safeParse(
        backendResponse,
      );

    if (!result.success) {
      throw new AuthRouteError(
        502,
        "An invalid website draft was received.",
      );
    }

    return NextResponse.json(result.data, {
      status: 201,

      headers: noStoreHeaders,
    });
  } catch (error: unknown) {
    return draftErrorResponse(error);
  }
}

export async function handleListWebsiteDrafts(
  request: NextRequest,
) {
  try {
    const token = requireSession(request);

    const searchParams =
      request.nextUrl.searchParams;

    const query =
      websiteDraftQuerySchema.safeParse({
        page:
          searchParams.get("page") ?? undefined,

        limit:
          searchParams.get("limit") ?? undefined,
      });

    if (!query.success) {
      throw new AuthRouteError(
        400,
        "Invalid pagination parameters.",
      );
    }

    const backendParams = new URLSearchParams({
      page: String(query.data.page),

      limit: String(query.data.limit),
    });

    const backendResponse = await wpfRequest(
      `/v1/website-drafts?${backendParams.toString()}`,
      {
        method: "GET",

        token,
      },
    );

    const result =
      websiteDraftListResponseSchema.safeParse(
        backendResponse,
      );

    if (!result.success) {
      throw new AuthRouteError(
        502,
        "An invalid website list was received.",
      );
    }

    return NextResponse.json(result.data, {
      status: 200,

      headers: noStoreHeaders,
    });
  } catch (error: unknown) {
    return draftErrorResponse(error);
  }
} 