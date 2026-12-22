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
  deleteWebsiteDraft,
  WebsiteDraftApiError,
} from "@/api/website-drafts/website-draft.api";

import { DELETE } from "@/app/api/website-drafts/[id]/route";

import {
  validWebsiteDraft,
} from "../fixtures/website-draft.fixture";

import {
  validSessionToken,
} from "../fixtures/auth.fixture";

const origin = "http://localhost:3000";
const backendUrl = "http://localhost:4000";
const draftId = validWebsiteDraft.id;

const deletedResponse = {
  success: true,
  message: "Website draft deleted successfully.",
  data: null,
};

interface RequestOptions {
  authenticated?: boolean;
  requestOrigin?: string | null;
  body?: unknown;
}

function createRequest({
  authenticated = true,
  requestOrigin = origin,
  body,
}: RequestOptions = {}) {
  const headers = new Headers();

  if (requestOrigin !== null) {
    headers.set("Origin", requestOrigin);
  }

  if (authenticated) {
    headers.set(
      "Cookie",
      `tedtek_session=${validSessionToken}`,
    );
  }

  if (body !== undefined) {
    headers.set(
      "Content-Type",
      "application/json",
    );
  }

  return new NextRequest(
    `${origin}/api/website-drafts/${draftId}`,
    {
      method: "DELETE",

      headers,

      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined,
    },
  );
}

function createContext(id = draftId) {
  return {
    params: Promise.resolve({ id }),
  };
}

describe("Website draft deletion", () => {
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

  it("deletes a website through the API client", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(deletedResponse),
    );

    await expect(
      deleteWebsiteDraft(draftId),
    ).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledWith(
      `/api/website-drafts/${draftId}`,

      expect.objectContaining({
        method: "DELETE",
        credentials: "same-origin",
        cache: "no-store",
        body: undefined,
      }),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects invalid IDs before making a request", async () => {
    await expect(
      deleteWebsiteDraft("../invalid"),
    ).rejects.toBeInstanceOf(
      WebsiteDraftApiError,
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects malformed API deletion responses", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        success: true,
        data: {},
      }),
    );

    await expect(
      deleteWebsiteDraft(draftId),
    ).rejects.toMatchObject({
      status: 502,
    });
  });

  it("preserves deletion API errors", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          success: false,
          message: "Website draft not found.",
        },
        {
          status: 404,
        },
      ),
    );

    await expect(
      deleteWebsiteDraft(draftId),
    ).rejects.toMatchObject({
      status: 404,
      message: "Website draft not found.",
    });
  });

  it("forwards authenticated deletion requests to the backend", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(deletedResponse),
    );

    const response = await DELETE(
      createRequest(),
      createContext(),
    );

    expect(response.status).toBe(200);

    expect(await response.json()).toEqual(
      deletedResponse,
    );

    const [url, options] =
      fetchMock.mock.calls[0];

    expect(String(url)).toBe(
      `${backendUrl}/v1/website-drafts/${draftId}`,
    );

    expect(options?.method).toBe("DELETE");

    expect(options?.body).toBeUndefined();

    expect(
      new Headers(options?.headers).get(
        "Authorization",
      ),
    ).toBe(`Bearer ${validSessionToken}`);

    expect(
      response.headers.get("Cache-Control"),
    ).toBe("no-store");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects unauthenticated deletion requests", async () => {
    const response = await DELETE(
      createRequest({
        authenticated: false,
      }),
      createContext(),
    );

    expect(response.status).toBe(401);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects deletion from an untrusted origin", async () => {
    const response = await DELETE(
      createRequest({
        requestOrigin: "https://untrusted.example",
      }),
      createContext(),
    );

    expect(response.status).toBe(403);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects deletion when the origin is missing", async () => {
    const response = await DELETE(
      createRequest({
        requestOrigin: null,
      }),
      createContext(),
    );

    expect(response.status).toBe(403);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects invalid route identifiers", async () => {
    const response = await DELETE(
      createRequest(),
      createContext("../invalid"),
    );

    expect(response.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects unexpected deletion request bodies", async () => {
    const response = await DELETE(
      createRequest({
        body: {
          customerId: "another-customer",
        },
      }),
      createContext(),
    );

    expect(response.status).toBe(400);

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

    const response = await DELETE(
      createRequest(),
      createContext(),
    );

    expect(response.status).toBe(404);
  });

  it("preserves expired-session responses", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        },
      ),
    );

    const response = await DELETE(
      createRequest(),
      createContext(),
    );

    expect(response.status).toBe(401);
  });

  it("rejects malformed backend deletion responses", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        success: true,

        message: "Deleted",

        data: validWebsiteDraft,
      }),
    );

    const response = await DELETE(
      createRequest(),
      createContext(),
    );

    expect(response.status).toBe(502);
  });
});