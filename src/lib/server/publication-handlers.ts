import "server-only";

import {
  NextResponse,
  type NextRequest,
} from "next/server";

import {
  publishWebsiteSchema,
  publicationResponseSchema,
} from "@/api/publishing/publication.contract";

import {
  websiteDraftIdSchema,
} from "@/api/website-drafts/website-draft-id";

import {
  AuthRouteError,
  authErrorResponse,
} from "./auth-error";

import { getSessionToken } from "./auth-cookie";
import { assertTrustedOrigin } from "./csrf";
import { readJsonBody } from "./read-json-body";
import { wpfRequest } from "./wpf-client";

type PublicationAction =
  | "get"
  | "publish"
  | "unpublish";

export async function handleWebsitePublication(
  request: NextRequest,
  id: string,
  action: PublicationAction,
) {
  try {
    if (action !== "get") {
      assertTrustedOrigin(request);
    }

    const token = getSessionToken(request);

    if (!token) {
      throw new AuthRouteError(
        401,
        "Please sign in to manage your website.",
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

    const path =
      `/v1/website-drafts/${encodeURIComponent(validatedId.data)}`;

    let backendResponse: unknown;
    let expectedSlug: string | undefined;

    switch (action) {
      case "get": {
        backendResponse = await wpfRequest(
          `${path}/publication`,
          {
            method: "GET",
            token,
          },
        );

        break;
      }

      case "publish": {
        const body = await readJsonBody(request, 1024);

        const payload =
          publishWebsiteSchema.safeParse(body);

        if (!payload.success) {
          throw new AuthRouteError(
            400,
            "Please enter a valid website subdomain.",
          );
        }

        expectedSlug = payload.data.slug;

        backendResponse = await wpfRequest(
          `${path}/publish`,
          {
            method: "POST",
            token,
            body: payload.data,
          },
        );

        break;
      }

      case "unpublish": {
        if (request.body !== null) {
          throw new AuthRouteError(
            400,
            "Unpublishing does not require a request body.",
          );
        }

        backendResponse = await wpfRequest(
          `${path}/unpublish`,
          {
            method: "POST",
            token,
          },
        );

        break;
      }
    }

    const result =
      publicationResponseSchema.safeParse(
        backendResponse,
      );

    if (!result.success) {
      throw new AuthRouteError(
        502,
        "An invalid publication response was received.",
      );
    }

    const publication = result.data.data;

    if (
      publication &&
      publication.websiteDraftId !== validatedId.data
    ) {
      throw new AuthRouteError(
        502,
        "An invalid website publication was received.",
      );
    }

    if (
      action === "publish" &&
      (
        !publication ||
        publication.slug !== expectedSlug ||
        publication.status !== "PUBLISHED" ||
        !publication.publishedAt
      )
    ) {
      throw new AuthRouteError(
        502,
        "Unable to confirm website publication.",
      );
    }

    if (
      action === "unpublish" &&
      publication?.status !== "UNPUBLISHED"
    ) {
      throw new AuthRouteError(
        502,
        "Unable to confirm website unpublishing.",
      );
    }

    return NextResponse.json(result.data, {
      status: 200,

      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error: unknown) {
    if (
      action === "publish" &&
      error instanceof AuthRouteError &&
      error.status === 409
    ) {
      return authErrorResponse(
        new AuthRouteError(
          409,
          "The subdomain is unavailable or your publication limit has been reached.",
        ),
      );
    }

    return authErrorResponse(error);
  }
}