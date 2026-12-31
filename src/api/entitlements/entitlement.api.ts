import {
  entitlementResponseSchema,
  type WebsiteEntitlement,
} from "./entitlement.contract";

import {
  websiteDraftIdSchema,
} from "@/api/website-drafts/website-draft-id";

export class EntitlementApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);

    this.name = "EntitlementApiError";
  }
}

export async function getWebsiteEntitlement(
  websiteDraftId: string,
  signal?: AbortSignal,
): Promise<WebsiteEntitlement> {
  const validatedId =
    websiteDraftIdSchema.safeParse(
      websiteDraftId,
    );

  if (!validatedId.success) {
    throw new EntitlementApiError(
      400,
      "Invalid website draft ID.",
    );
  }

  const id = validatedId.data;

  const response = await fetch(
    `/api/website-drafts/${encodeURIComponent(id)}/entitlement`,
    {
      method: "GET",

      headers: {
        Accept: "application/json",
      },

      credentials: "same-origin",

      cache: "no-store",

      redirect: "error",

      signal,
    },
  );

  if (!response.ok) {
    switch (response.status) {
      case 401:
        throw new EntitlementApiError(
          401,
          "Please sign in again.",
        );

      case 403:
        throw new EntitlementApiError(
          403,
          "You cannot access this website plan.",
        );

      case 404:
        throw new EntitlementApiError(
          404,
          "Website not found.",
        );

      case 429:
        throw new EntitlementApiError(
          429,
          "Too many requests. Please try again later.",
        );

      default:
        throw new EntitlementApiError(
          response.status,
          "Unable to load your website plan.",
        );
    }
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new EntitlementApiError(
      502,
      "An invalid website plan was received.",
    );
  }

  const result =
    entitlementResponseSchema.safeParse(data);

  if (
    !result.success ||
    result.data.data.websiteDraftId !== id
  ) {
    throw new EntitlementApiError(
      502,
      "An invalid website plan was received.",
    );
  }

  return result.data.data;
}