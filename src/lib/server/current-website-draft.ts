import "server-only";

import { cookies } from "next/headers";

import {
  websiteDraftResponseSchema,
  type WebsiteDraft,
} from "@/api/website-drafts/website-draft.contract";

import {
  websiteDraftIdSchema,
} from "@/api/website-drafts/website-draft-id";

import { SESSION_COOKIE_NAME } from "./auth-cookie";
import { AuthRouteError } from "./auth-error";
import { wpfRequest } from "./wpf-client";

export async function getServerWebsiteDraft(
  id: string,
): Promise<WebsiteDraft> {
  const cookieStore = await cookies();

  const token = cookieStore.get(
    SESSION_COOKIE_NAME,
  )?.value;

  if (
    !token ||
    !/^[A-Za-z0-9_-]{43}$/.test(token)
  ) {
    throw new AuthRouteError(
      401,
      "Please sign in to access your website.",
    );
  }

  const validatedId =
    websiteDraftIdSchema.safeParse(id);

  if (!validatedId.success) {
    throw new AuthRouteError(
      404,
      "Website draft not found.",
    );
  }

  const response = await wpfRequest(
    `/v1/website-drafts/${encodeURIComponent(validatedId.data)}`,
    {
      method: "GET",
      token,
    },
  );

  const result =
    websiteDraftResponseSchema.safeParse(response);

  if (
    !result.success ||
    result.data.data.id !== validatedId.data
  ) {
    throw new AuthRouteError(
      502,
      "An invalid website draft was received.",
    );
  }

  return result.data.data;
}