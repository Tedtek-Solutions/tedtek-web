import "server-only";

import {
  NextResponse,
  type NextRequest,
} from "next/server";

import {
  entitlementResponseSchema,
} from "@/api/entitlements/entitlement.contract";

import {
  websiteDraftIdSchema,
} from "@/api/website-drafts/website-draft-id";

import {
  AuthRouteError,
  authErrorResponse,
} from "./auth-error";

import {
  getSessionToken,
} from "./auth-cookie";

import {
  wpfRequest,
} from "./wpf-client";

export async function handleWebsiteEntitlement(
  request: NextRequest,
  websiteDraftId: string,
) {
  try {
    const token = getSessionToken(request);

    if (!token) {
      throw new AuthRouteError(
        401,
        "Please sign in to view your website plan.",
      );
    }

    const validatedId =
      websiteDraftIdSchema.safeParse(
        websiteDraftId,
      );

    if (!validatedId.success) {
      throw new AuthRouteError(
        400,
        "Invalid website draft ID.",
      );
    }

    const id = validatedId.data;

    const response = await wpfRequest(
      `/v1/website-drafts/${encodeURIComponent(id)}/entitlement`,
      {
        method: "GET",
        token,
      },
    );

    const result =
      entitlementResponseSchema.safeParse(
        response,
      );

    if (
      !result.success ||
      result.data.data.websiteDraftId !== id
    ) {
      throw new AuthRouteError(
        502,
        "An invalid website entitlement was received.",
      );
    }

    return NextResponse.json(result.data, {
      status: 200,

      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error: unknown) {
    return authErrorResponse(error);
  }
}