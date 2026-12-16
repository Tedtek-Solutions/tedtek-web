import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { NextRequest } from "next/server";

import {
  updateWebsiteDraft,
  WebsiteDraftApiError,
} from "@/api/website-drafts/website-draft.api";

import type {
  SaveWebsiteDraftInput,
  WebsiteDraft,
} from "@/api/website-drafts/website-draft.contract";

import { PUT } from "@/app/api/website-drafts/[id]/route";

import {
  validPreviewRequest,
} from "../fixtures/website-preview.fixture";

import {
  validWebsiteDraft,
} from "../fixtures/website-draft.fixture";

import {
  validSessionToken,
} from "../fixtures/auth.fixture";

const origin = "http://localhost:3000";
const backendUrl = "http://localhost:4000";

const draftId = validWebsiteDraft.id;

const updatedInput: SaveWebsiteDraftInput = {
  ...validPreviewRequest,

  business: {
    ...validPreviewRequest.business,
    name: "Acme Digital Solutions",
  },
};

const updatedWebsite: WebsiteDraft = {
  ...validWebsiteDraft,

  websiteInput: {
    ...validWebsiteDraft.websiteInput,
    business: updatedInput.business,
  },

  updatedAt: "2026-12-16T12:00:00.000Z",
};

const updatedResponse = {
  success: true,
  message: "Website draft updated successfully.",
  data: updatedWebsite,
};

interface RequestOptions {
  body?: unknown;
  authenticated?: boolean;
  requestOrigin?: string;
  contentType?: string;
}

function createRequest({
  body = updatedInput,
  authenticated = true,
  requestOrigin = origin,
  contentType = "application/json",
}: RequestOptions = {}) {
  const headers = new Headers({
    Origin: requestOrigin,
    "Content-Type": contentType,
  });

  if (authenticated) {
    headers.set(
      "Cookie",
      `tedtek_session=${validSessionToken}`,
    );
  }

  return new NextRequest(
    `${origin}/api/website-drafts/${draftId}`,
    {
      method: "PUT",
      headers,
      body: JSON.stringify(body),
    },
  );
}

function createContext(id = draftId) {
  return {
    params: Promise.resolve({ id }),
  };
}

describe("Website draft updates", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();

    vi.stubGlobal("fetch", fetchMock);

    vi.stubEnv("APP_ORIGIN", origin);

    vi.stubEnv("WPF_API_URL", backendUrl);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("updates an existing website through the API client", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(updatedResponse),
    );

    const result = await updateWebsiteDraft(
      draftId,
      updatedInput,
    );

    expect(result).toEqual(updatedWebsite);

    expect(result.id).toBe(draftId);

    expect(fetchMock).toHaveBeenCalledWith(
      `/api/website-drafts/${draftId}`,

      expect.objectContaining({
        method: "PUT",
        credentials: "same-origin",
        cache: "no-store",
      }),
    );

    const options =
      fetchMock.mock.calls[0]?.[1];

    expect(
      JSON.parse(String(options?.body)),
    ).toEqual(updatedInput);
  });

  it("rejects invalid website identifiers", async () => {
    await expect(
      updateWebsiteDraft(
        "../invalid",
        updatedInput,
      ),
    ).rejects.toBeInstanceOf(
      WebsiteDraftApiError,
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects invalid website information before sending a request", async () => {
    await expect(
      updateWebsiteDraft(draftId, {
        ...updatedInput,
        services: [],
      }),
    ).rejects.toThrow();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("forwards an authenticated update to the backend", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(updatedResponse),
    );

    const response = await PUT(
      createRequest(),
      createContext(),
    );

    expect(response.status).toBe(200);

    expect(await response.json()).toEqual(
      updatedResponse,
    );

    const [url, options] =
      fetchMock.mock.calls[0];

    expect(String(url)).toBe(
      `${backendUrl}/v1/website-drafts/${draftId}`,
    );

    expect(options?.method).toBe("PUT");

    expect(
      new Headers(options?.headers).get(
        "Authorization",
      ),
    ).toBe(`Bearer ${validSessionToken}`);

    expect(
      JSON.parse(String(options?.body)),
    ).toEqual(updatedInput);

    expect(
      response.headers.get("Cache-Control"),
    ).toBe("no-store");
  });

  it("rejects unauthenticated updates", async () => {
    const response = await PUT(
      createRequest({
        authenticated: false,
      }),
      createContext(),
    );

    expect(response.status).toBe(401);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects updates from untrusted origins", async () => {
    const response = await PUT(
      createRequest({
        requestOrigin: "https://untrusted.example",
      }),
      createContext(),
    );

    expect(response.status).toBe(403);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects customer ownership manipulation", async () => {
    const response = await PUT(
      createRequest({
        body: {
          ...updatedInput,
          customerId: "another-customer",
        },
      }),
      createContext(),
    );

    expect(response.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects unsupported content types", async () => {
    const response = await PUT(
      createRequest({
        contentType: "text/plain",
      }),
      createContext(),
    );

    expect(response.status).toBe(415);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects excessively large update requests", async () => {
    const response = await PUT(
      createRequest({
        body: {
          content: "a".repeat(70_000),
        },
      }),
      createContext(),
    );

    expect(response.status).toBe(413);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("preserves backend ownership-related not-found responses", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          message: "Website draft not found.",
        },
        {
          status: 404,
        },
      ),
    );

    const response = await PUT(
      createRequest(),
      createContext(),
    );

    expect(response.status).toBe(404);
  });

  it("rejects responses containing a different website ID", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        ...updatedResponse,

        data: {
          ...updatedWebsite,
          id: "different-website",
        },
      }),
    );

    const response = await PUT(
      createRequest(),
      createContext(),
    );

    expect(response.status).toBe(502);
  });

  it("rejects malformed backend update responses", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        success: true,
        data: {},
      }),
    );

    const response = await PUT(
      createRequest(),
      createContext(),
    );

    expect(response.status).toBe(502);
  });
});