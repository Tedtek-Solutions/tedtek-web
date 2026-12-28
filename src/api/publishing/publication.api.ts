import {
  publishWebsiteSchema,
  publicationResponseSchema,
  type WebsitePublication,
} from "./publication.contract";

import {
  websiteDraftIdSchema,
} from "@/api/website-drafts/website-draft-id";

import {
  websiteDraftErrorSchema,
} from "@/api/website-drafts/website-draft.contract";

export class PublicationApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);

    this.name = "PublicationApiError";
  }
}

interface PublicationRequestOptions {
  method: "GET" | "POST" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

async function publicationRequest(
  id: string,
  options: PublicationRequestOptions,
): Promise<WebsitePublication | null> {
  const validatedId = websiteDraftIdSchema.safeParse(id);

  if (!validatedId.success) {
    throw new PublicationApiError(
      400,
      "Invalid website draft ID.",
    );
  }

  const response = await fetch(
    `/api/website-drafts/${encodeURIComponent(validatedId.data)}/publication`,
    {
      method: options.method,

      credentials: "same-origin",

      headers: {
        Accept: "application/json",

        ...(options.body !== undefined
          ? { "Content-Type": "application/json" }
          : {}),
      },

      body:
        options.body !== undefined
          ? JSON.stringify(options.body)
          : undefined,

      cache: "no-store",
      signal: options.signal,
    },
  );

  const body: unknown = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    const error = websiteDraftErrorSchema.safeParse(body);

    throw new PublicationApiError(
      response.status,

      error.success
        ? error.data.message
        : "Unable to process the publication request.",
    );
  }

  const result = publicationResponseSchema.safeParse(body);

  if (
    !result.success ||
    (
      result.data.data &&
      result.data.data.websiteDraftId !== validatedId.data
    )
  ) {
    throw new PublicationApiError(
      502,
      "An invalid publication response was received.",
    );
  }

  return result.data.data;
}

export async function getWebsitePublication(
  id: string,
  signal?: AbortSignal,
): Promise<WebsitePublication | null> {
  return publicationRequest(id, {
    method: "GET",
    signal,
  });
}

export async function publishWebsite(
  id: string,
  slug: string,
): Promise<WebsitePublication> {
  const payload = publishWebsiteSchema.safeParse({ slug });

  if (!payload.success) {
    throw new PublicationApiError(
      400,
      "Please enter a valid website subdomain.",
    );
  }

  const publication = await publicationRequest(id, {
    method: "POST",
    body: payload.data,
  });

  if (
    !publication ||
    publication.status !== "PUBLISHED" ||
    publication.slug !== payload.data.slug ||
    !publication.publishedAt
  ) {
    throw new PublicationApiError(
      502,
      "Unable to confirm website publication.",
    );
  }

  return publication;
}

export async function unpublishWebsite(
  id: string,
): Promise<WebsitePublication> {
  const publication = await publicationRequest(id, {
    method: "DELETE",
  });

  if (publication?.status !== "UNPUBLISHED") {
    throw new PublicationApiError(
      502,
      "Unable to confirm website unpublishing.",
    );
  }

  return publication;
}