import {
  saveWebsiteDraftSchema,
  websiteDraftResponseSchema,
  websiteDraftListResponseSchema,
  websiteDraftDeleteResponseSchema,
  websiteDraftQuerySchema,
  websiteDraftErrorSchema,
  type SaveWebsiteDraftInput,
  type WebsiteDraft,
  type WebsiteDraftQuery,
  type WebsiteDraftList,
} from "./website-draft.contract";

import {
  websiteDraftIdSchema,
} from "./website-draft-id";

export class WebsiteDraftApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);

    this.name = "WebsiteDraftApiError";
  }
}

interface WebsiteDraftRequestOptions {
  method: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

async function websiteDraftRequest(
  path: string,
  options: WebsiteDraftRequestOptions,
): Promise<unknown> {
  const response = await fetch(path, {
    method: options.method,

    credentials: "same-origin",

    headers: {
      Accept: "application/json",

      ...(options.body !== undefined
        ? {
            "Content-Type": "application/json",
          }
        : {}),
    },

    body:
      options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,

    cache: "no-store",

    signal: options.signal,
  });

  const body: unknown = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    const error =
      websiteDraftErrorSchema.safeParse(body);

    throw new WebsiteDraftApiError(
      response.status,

      error.success
        ? error.data.message
        : "Unable to process your website request.",
    );
  }

  return body;
}

function parseWebsiteDraft(
  body: unknown,
  expectedId?: string,
): WebsiteDraft {
  const result =
    websiteDraftResponseSchema.safeParse(body);

  if (
    !result.success ||
    (
      expectedId !== undefined &&
      result.data.data.id !== expectedId
    )
  ) {
    throw new WebsiteDraftApiError(
      502,
      "An invalid website draft response was received.",
    );
  }

  return result.data.data;
}

function getWebsiteDraftPath(
  id: string,
): string {
  const result =
    websiteDraftIdSchema.safeParse(id);

  if (!result.success) {
    throw new WebsiteDraftApiError(
      400,
      "Invalid website draft ID.",
    );
  }

  return `/api/website-drafts/${encodeURIComponent(result.data)}`;
}

export async function saveWebsiteDraft(
  input: SaveWebsiteDraftInput,
): Promise<WebsiteDraft> {
  const payload =
    saveWebsiteDraftSchema.parse(input);

  const body = await websiteDraftRequest(
    "/api/website-drafts",
    {
      method: "POST",
      body: payload,
    },
  );

  return parseWebsiteDraft(body);
}

export async function getWebsiteDrafts(
  query: Partial<WebsiteDraftQuery> = {},
  signal?: AbortSignal,
): Promise<WebsiteDraftList> {
  const validatedQuery =
    websiteDraftQuerySchema.parse(query);

  const searchParams = new URLSearchParams({
    page: String(validatedQuery.page),
    limit: String(validatedQuery.limit),
  });

  const body = await websiteDraftRequest(
    `/api/website-drafts?${searchParams.toString()}`,
    {
      method: "GET",
      signal,
    },
  );

  const result =
    websiteDraftListResponseSchema.safeParse(body);

  if (!result.success) {
    throw new WebsiteDraftApiError(
      502,
      "An invalid website list was received.",
    );
  }

  return {
    data: result.data.data,
    meta: result.data.meta,
  };
}

export async function getWebsiteDraft(
  id: string,
  signal?: AbortSignal,
): Promise<WebsiteDraft> {
  const body = await websiteDraftRequest(
    getWebsiteDraftPath(id),
    {
      method: "GET",
      signal,
    },
  );

  return parseWebsiteDraft(body, id);
}

export async function updateWebsiteDraft(
  id: string,
  input: SaveWebsiteDraftInput,
): Promise<WebsiteDraft> {
  const path = getWebsiteDraftPath(id);

  const payload =
    saveWebsiteDraftSchema.parse(input);

  const body = await websiteDraftRequest(
    path,
    {
      method: "PUT",
      body: payload,
    },
  );

  return parseWebsiteDraft(body, id);
}

export async function deleteWebsiteDraft(
  id: string,
): Promise<void> {
  const body = await websiteDraftRequest(
    getWebsiteDraftPath(id),
    {
      method: "DELETE",
    },
  );

  const result =
    websiteDraftDeleteResponseSchema.safeParse(body);

  if (!result.success) {
    throw new WebsiteDraftApiError(
      502,
      "An invalid website deletion response was received.",
    );
  }
}