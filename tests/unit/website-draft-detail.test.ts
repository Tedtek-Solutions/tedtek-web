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
  getWebsiteDraft,
  WebsiteDraftApiError,
} from "@/api/website-drafts/website-draft.api";

import {
  GET,
} from "@/app/api/website-drafts/[id]/route";

import {
  draftToPreviewRequest,
} from "@/features/website-drafts/lib/draft-to-preview-request";

import {
  validSessionToken,
} from "../fixtures/auth.fixture";

import {
  validPreviewRequest,
} from "../fixtures/website-preview.fixture";

import {
  validWebsiteDraft,
  validWebsiteDraftResponse,
} from "../fixtures/website-draft.fixture";

const backendUrl = "http://localhost:4000";
const frontendUrl = "http://localhost:3000";

const draftId = validWebsiteDraft.id;

function createRequest(
  authenticated = true,
) {
  const headers = new Headers();

  if (authenticated) {
    headers.set(
      "Cookie",
      `tedtek_session=${validSessionToken}`,
    );
  }

  return new NextRequest(
    `${frontendUrl}/api/website-drafts/${draftId}`,
    {
      method: "GET",

      headers,
    },
  );
}

function createContext(
  id = draftId,
) {
  return {
    params: Promise.resolve({ id }),
  };
}

describe("Individual website drafts", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();

    vi.stubGlobal("fetch", fetchMock);

    vi.stubEnv("WPF_API_URL", backendUrl);
  });

  afterEach(() => {
    vi.unstubAllGlobals();

    vi.unstubAllEnvs();
  });

  it("retrieves a saved website through the API client", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        validWebsiteDraftResponse,
      ),
    );

    await expect(
      getWebsiteDraft(draftId),
    ).resolves.toEqual(validWebsiteDraft);

    expect(fetchMock).toHaveBeenCalledWith(
      `/api/website-drafts/${draftId}`,

      expect.objectContaining({
        method: "GET",

        credentials: "same-origin",

        cache: "no-store",
      }),
    );
  });

  it("rejects invalid website IDs before making a request", async () => {
    await expect(
      getWebsiteDraft("../invalid"),
    ).rejects.toBeInstanceOf(
      WebsiteDraftApiError,
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("retrieves an authenticated website draft through the server route", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        validWebsiteDraftResponse,
      ),
    );

    const response = await GET(
      createRequest(),

      createContext(),
    );

    expect(response.status).toBe(200);

    expect(await response.json()).toEqual(
      validWebsiteDraftResponse,
    );

    const [url, options] =
      fetchMock.mock.calls[0];

    expect(String(url)).toBe(
      `${backendUrl}/v1/website-drafts/${draftId}`,
    );

    expect(
      new Headers(options?.headers).get(
        "Authorization",
      ),
    ).toBe(`Bearer ${validSessionToken}`);

    expect(
      response.headers.get("Cache-Control"),
    ).toBe("no-store");
  });

  it("rejects unauthenticated website requests", async () => {
    const response = await GET(
      createRequest(false),

      createContext(),
    );

    expect(response.status).toBe(401);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects invalid route identifiers", async () => {
    const response = await GET(
      createRequest(),

      createContext("../invalid"),
    );

    expect(response.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("preserves backend not-found responses", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          message: "Website not found.",
        },
        {
          status: 404,
        },
      ),
    );

    const response = await GET(
      createRequest(),

      createContext(),
    );

    expect(response.status).toBe(404);
  });

  it("rejects malformed backend responses", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        success: true,

        data: {},
      }),
    );

    const response = await GET(
      createRequest(),

      createContext(),
    );

    expect(response.status).toBe(502);
  });

  it("reconstructs the original preview request from a saved website", () => {
    const result = draftToPreviewRequest(
      validWebsiteDraft,
    );

    expect(result).toEqual(
      validPreviewRequest,
    );
  });
});