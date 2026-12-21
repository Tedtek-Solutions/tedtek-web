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
  GET,
  POST,
} from "@/app/api/website-drafts/route";

import {
  validSessionToken,
} from "../fixtures/auth.fixture";

import {
  validPreviewRequest,
} from "../fixtures/website-preview.fixture";

import {
  validWebsiteDraftResponse,
  validWebsiteDraftListResponse,
} from "../fixtures/website-draft.fixture";

const origin = "http://localhost:3000";
const backendUrl = "http://localhost:4000";

interface RequestOptions {
  method: "GET" | "POST";
  body?: unknown;
  authenticated?: boolean;
  requestOrigin?: string;
  query?: string;
}

function createRequest({
  method,
  body,
  authenticated = true,
  requestOrigin = origin,
  query = "",
}: RequestOptions): NextRequest {
  const headers = new Headers({
    Origin: requestOrigin,

    "Content-Type": "application/json",
  });

  if (authenticated) {
    headers.set(
      "Cookie",
      `tedtek_session=${validSessionToken}`,
    );
  }

  return new NextRequest(
    `${origin}/api/website-drafts${query}`,
    {
      method,
      headers,

      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined,
    },
  );
}

describe("Website draft routes", () => {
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

  it("creates an authenticated website draft", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        validWebsiteDraftResponse,
        { status: 201 },
      ),
    );

    const response = await POST(
      createRequest({
        method: "POST",
        body: validPreviewRequest,
      }),
    );

    expect(response.status).toBe(201);

    expect(await response.json()).toEqual(
      validWebsiteDraftResponse,
    );

    const [url, options] =
      fetchMock.mock.calls[0];

    expect(String(url)).toBe(
      `${backendUrl}/v1/website-drafts`,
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

  it("rejects unauthenticated website creation", async () => {
    const response = await POST(
      createRequest({
        method: "POST",
        body: validPreviewRequest,
        authenticated: false,
      }),
    );

    expect(response.status).toBe(401);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects untrusted origins", async () => {
    const response = await POST(
      createRequest({
        method: "POST",
        body: validPreviewRequest,
        requestOrigin: "https://untrusted.example",
      }),
    );

    expect(response.status).toBe(403);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects invalid website information", async () => {
    const response = await POST(
      createRequest({
        method: "POST",

        body: {
          ...validPreviewRequest,
          services: [],
        },
      }),
    );

    expect(response.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects customer ownership manipulation", async () => {
    const response = await POST(
      createRequest({
        method: "POST",

        body: {
          ...validPreviewRequest,
          customerId: "another-customer",
        },
      }),
    );

    expect(response.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("retrieves the customer's website drafts", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        validWebsiteDraftListResponse,
      ),
    );

    const response = await GET(
      createRequest({
        method: "GET",
        query: "?page=1&limit=20",
      }),
    );

    expect(response.status).toBe(200);

    expect(await response.json()).toEqual(
      validWebsiteDraftListResponse,
    );

    expect(
      String(fetchMock.mock.calls[0][0]),
    ).toBe(
      `${backendUrl}/v1/website-drafts?page=1&limit=20`,
    );
  });

  it("rejects unauthenticated website listing", async () => {
    const response = await GET(
      createRequest({
        method: "GET",
        authenticated: false,
      }),
    );

    expect(response.status).toBe(401);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects invalid pagination", async () => {
    const response = await GET(
      createRequest({
        method: "GET",
        query: "?page=0&limit=100",
      }),
    );

    expect(response.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("handles expired backend sessions", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          message: "Invalid session.",
        },
        {
          status: 401,
        },
      ),
    );

    const response = await POST(
      createRequest({
        method: "POST",
        body: validPreviewRequest,
      }),
    );

    expect(response.status).toBe(401);
  });

  it("rejects invalid backend draft responses", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        success: true,
        data: {},
      }),
    );

    const response = await POST(
      createRequest({
        method: "POST",
        body: validPreviewRequest,
      }),
    );

    expect(response.status).toBe(502);
  });
});