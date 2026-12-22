import "server-only";

import {
  NextResponse,
  type NextRequest,
} from "next/server";

import {
  saveWebsiteDraftSchema,
  websiteDraftResponseSchema,
  websiteDraftDeleteResponseSchema,
} from "@/api/website-drafts/website-draft.contract";

import {
  websiteDraftIdSchema,
} from "@/api/website-drafts/website-draft-id";

import {
  AuthRouteError,
  authErrorResponse,
} from "./auth-error";

import { getSessionToken } from "./auth-cookie";
import { assertTrustedOrigin } from "./csrf";
import { wpfRequest } from "./wpf-client";
import { readJsonBody } from "./read-json-body";

const noStoreHeaders = {
  "Cache-Control": "no-store",
};

function getRequestContext(
  request: NextRequest,
  id: string,
) {
  const token = getSessionToken(request);

  if (!token) {
    throw new AuthRouteError(
      401,
      "Please sign in to access your website.",
    );
  }

  const validatedId =
    websiteDraftIdSchema.safeParse(id);

  if (!validatedId.success) {
    throw new AuthRouteError(
      400,
      "Invalid website draft ID.",
    );
  }

  return {
    token,

    id: validatedId.data,

    path: `/v1/website-drafts/${encodeURIComponent(validatedId.data)}`,
  };
}

function createDraftResponse(
  backendResponse: unknown,
  expectedId: string,
) {
  const result =
    websiteDraftResponseSchema.safeParse(
      backendResponse,
    );

  if (
    !result.success ||
    result.data.data.id !== expectedId
  ) {
    throw new AuthRouteError(
      502,
      "An invalid website draft was received.",
    );
  }

  return NextResponse.json(result.data, {
    status: 200,
    headers: noStoreHeaders,
  });
}

export async function handleGetWebsiteDraft(
  request: NextRequest,
  id: string,
) {
  try {
    const context =
      getRequestContext(request, id);

    const backendResponse = await wpfRequest(
      context.path,
      {
        method: "GET",
        token: context.token,
      },
    );

    return createDraftResponse(
      backendResponse,
      context.id,
    );
  } catch (error: unknown) {
    return authErrorResponse(error);
  }
}

export async function handleUpdateWebsiteDraft(
  request: NextRequest,
  id: string,
) {
  try {
    assertTrustedOrigin(request);

    const context =
      getRequestContext(request, id);

    const body = await readJsonBody(request);

    const payload =
      saveWebsiteDraftSchema.safeParse(body);

    if (!payload.success) {
      throw new AuthRouteError(
        400,
        "Please check your website information.",
      );
    }

    const backendResponse = await wpfRequest(
      context.path,
      {
        method: "PUT",
        token: context.token,
        body: payload.data,
      },
    );

    return createDraftResponse(
      backendResponse,
      context.id,
    );
  } catch (error: unknown) {
    return authErrorResponse(error);
  }
}

export async function handleDeleteWebsiteDraft(
  request: NextRequest,
  id: string,
) {
  try {
    assertTrustedOrigin(request);

    const context =
      getRequestContext(request, id);

    if (request.body !== null) {
      throw new AuthRouteError(
        400,
        "Website deletion does not require a request body.",
      );
    }

    const backendResponse = await wpfRequest(
      context.path,
      {
        method: "DELETE",
        token: context.token,
      },
    );

    const result =
      websiteDraftDeleteResponseSchema.safeParse(
        backendResponse,
      );

    if (!result.success) {
      throw new AuthRouteError(
        502,
        "An invalid website deletion response was received.",
      );
    }

    return NextResponse.json(result.data, {
      status: 200,
      headers: noStoreHeaders,
    });
  } catch (error: unknown) {
    return authErrorResponse(error);
  }
}