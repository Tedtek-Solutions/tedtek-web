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
  DELETE,
} from "@/app/api/website-drafts/[id]/publication/route";

import {
  validSessionToken,
} from "../fixtures/auth.fixture";

const origin = "http://localhost:3000";
const backendUrl = "http://localhost:4000";
const websiteId = "draft-1";

const timestamp = "2026-12-28T12:00:00.000Z";

const publication = {
  id: "publication-1",
  websiteDraftId: websiteId,
  slug: "acme-solutions",
  status: "PUBLISHED",
  templateId: "business-modern",
  templateVersion: "1.0.0",
  publishedAt: timestamp,
  createdAt: timestamp,
  updatedAt: timestamp,
};

const handlers = {
  GET,
  POST,
  DELETE,
};

type RequestMethod = keyof typeof handlers;

interface RequestOptions {
  body?: unknown;
  authenticated?: boolean;
  requestOrigin?: string | null;
}

function createRequest(
  method: RequestMethod,
  {
    body,
    authenticated = true,
    requestOrigin = origin,
  }: RequestOptions = {},
): NextRequest {
  const headers = new Headers({
    "Content-Type": "application/json",
  });

  if (requestOrigin !== null) {
    headers.set("Origin", requestOrigin);
  }

  if (authenticated) {
    headers.set(
      "Cookie",
      `tedtek_session=${validSessionToken}`,
    );
  }

  return new NextRequest(
    `${origin}/api/website-drafts/${websiteId}/publication`,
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

function invoke(
  method: RequestMethod,
  options: RequestOptions = {},
  id = websiteId,
) {
  return handlers[method](
    createRequest(method, options),
    {
      params: Promise.resolve({ id }),
    },
  );
}

describe("Website publication routes", () => {
  const fetchMock = vi.fn<typeof fetch>();

  function respond(
    body: unknown,
    status = 200,
  ) {
    fetchMock.mockResolvedValueOnce(
      Response.json(body, { status }),
    );
  }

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

  it("retrieves publication metadata", async () => {
    respond({
      success: true,
      data: publication,
    });

    const response = await invoke("GET");

    expect(response.status).toBe(200);

    expect(await response.json()).toEqual({
      success: true,
      data: publication,
    });

    expect(
      response.headers.get("Cache-Control"),
    ).toBe("no-store");

    const [url, options] = fetchMock.mock.calls[0];

    expect(String(url)).toBe(
      `${backendUrl}/v1/website-drafts/${websiteId}/publication`,
    );

    expect(options?.method).toBe("GET");

    expect(
      new Headers(options?.headers).get(
        "Authorization",
      ),
    ).toBe(`Bearer ${validSessionToken}`);
  });

  it("returns null when a publication does not exist", async () => {
    respond({
      success: true,
      data: null,
    });

    const response = await invoke("GET");

    expect(response.status).toBe(200);

    expect(await response.json()).toEqual({
      success: true,
      data: null,
    });
  });

  it.each(["GET", "POST", "DELETE"] as const)(
    "rejects unauthenticated %s requests",
    async (method) => {
      const response = await invoke(method, {
        authenticated: false,
      });

      expect(response.status).toBe(401);

      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it.each(["POST", "DELETE"] as const)(
    "rejects untrusted origins for %s requests",
    async (method) => {
      const response = await invoke(method, {
        requestOrigin: "https://untrusted.example",
      });

      expect(response.status).toBe(403);

      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it.each(["POST", "DELETE"] as const)(
    "rejects missing origins for %s requests",
    async (method) => {
      const response = await invoke(method, {
        requestOrigin: null,
      });

      expect(response.status).toBe(403);

      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("rejects invalid website draft identifiers", async () => {
    const response = await invoke(
      "GET",
      {},
      "draft/1",
    );

    expect(response.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("publishes a website using a normalized subdomain", async () => {
    respond({
      success: true,
      data: publication,
    });

    const response = await invoke("POST", {
      body: {
        slug: " Acme-Solutions ",
      },
    });

    expect(response.status).toBe(200);

    expect(await response.json()).toEqual({
      success: true,
      data: publication,
    });

    expect(
      response.headers.get("Cache-Control"),
    ).toBe("no-store");

    const [url, options] = fetchMock.mock.calls[0];

    expect(String(url)).toBe(
      `${backendUrl}/v1/website-drafts/${websiteId}/publish`,
    );

    expect(options?.method).toBe("POST");

    expect(options?.body).toBe(
      JSON.stringify({
        slug: "acme-solutions",
      }),
    );

    expect(
      new Headers(options?.headers).get(
        "Authorization",
      ),
    ).toBe(`Bearer ${validSessionToken}`);
  });

  it.each([
    "ab",
    "-acme",
    "acme-",
    "acme--solutions",
    "acme solutions",
    "acme.example.com",
  ])(
    "rejects invalid subdomain %s",
    async (slug) => {
      const response = await invoke("POST", {
        body: { slug },
      });

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("rejects customer-supplied website HTML", async () => {
    const response = await invoke("POST", {
      body: {
        slug: "acme-solutions",
        html: "<script>alert(1)</script>",
      },
    });

    expect(response.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects ownership manipulation", async () => {
    const response = await invoke("POST", {
      body: {
        slug: "acme-solutions",
        customerId: "another-customer",
      },
    });

    expect(response.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("handles reserved subdomains rejected by the backend", async () => {
    respond(
      {
        message: "This subdomain is reserved.",
      },
      400,
    );

    const response = await invoke("POST", {
      body: {
        slug: "admin",
      },
    });

    expect(response.status).toBe(400);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("handles publication conflicts", async () => {
    respond(
      {
        message: "Database constraint failed.",
      },
      409,
    );

    const response = await invoke("POST", {
      body: {
        slug: "acme-solutions",
      },
    });

    expect(response.status).toBe(409);

    const body = await response.text();

    expect(body).toContain(
      "The subdomain is unavailable or your publication limit has been reached.",
    );

    expect(body).not.toContain(
      "Database constraint failed.",
    );
  });

  it("handles websites not owned by the customer", async () => {
    respond(
      {
        message: "Website not found.",
      },
      404,
    );

    const response = await invoke("POST", {
      body: {
        slug: "acme-solutions",
      },
    });

    expect(response.status).toBe(404);
  });

  it("unpublishes a website using the backend POST endpoint", async () => {
    const unpublished = {
      ...publication,
      status: "UNPUBLISHED",
    };

    respond({
      success: true,
      data: unpublished,
    });

    const response = await invoke("DELETE");

    expect(response.status).toBe(200);

    expect(await response.json()).toEqual({
      success: true,
      data: unpublished,
    });

    expect(
      response.headers.get("Cache-Control"),
    ).toBe("no-store");

    const [url, options] = fetchMock.mock.calls[0];

    expect(String(url)).toBe(
      `${backendUrl}/v1/website-drafts/${websiteId}/unpublish`,
    );

    expect(options?.method).toBe("POST");

    expect(
      new Headers(options?.headers).get(
        "Authorization",
      ),
    ).toBe(`Bearer ${validSessionToken}`);
  });

  it("rejects request bodies when unpublishing", async () => {
    const response = await invoke("DELETE", {
      body: {
        slug: "another-website",
      },
    });

    expect(response.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects malformed backend responses", async () => {
    respond({
      success: true,
      data: {
        status: "PUBLISHED",
      },
    });

    const response = await invoke("GET");

    expect(response.status).toBe(502);
  });

  it("rejects publications belonging to a different website draft", async () => {
    respond({
      success: true,
      data: {
        ...publication,
        websiteDraftId: "another-draft",
      },
    });

    const response = await invoke("GET");

    expect(response.status).toBe(502);
  });

  it("rejects publication confirmation with a different subdomain", async () => {
    respond({
      success: true,
      data: {
        ...publication,
        slug: "another-business",
      },
    });

    const response = await invoke("POST", {
      body: {
        slug: "acme-solutions",
      },
    });

    expect(response.status).toBe(502);
  });

  it("rejects publication without a published timestamp", async () => {
    respond({
      success: true,
      data: {
        ...publication,
        publishedAt: null,
      },
    });

    const response = await invoke("POST", {
      body: {
        slug: "acme-solutions",
      },
    });

    expect(response.status).toBe(502);
  });

  it("rejects unsuccessful publication confirmation", async () => {
    respond({
      success: true,
      data: {
        ...publication,
        status: "UNPUBLISHED",
      },
    });

    const response = await invoke("POST", {
      body: {
        slug: "acme-solutions",
      },
    });

    expect(response.status).toBe(502);
  });

  it("rejects unsuccessful unpublication confirmation", async () => {
    respond({
      success: true,
      data: publication,
    });

    const response = await invoke("DELETE");

    expect(response.status).toBe(502);
  });

  it("does not expose generated HTML through publication metadata", async () => {
    respond({
      success: true,
      data: {
        ...publication,
        html: "<html>Website content</html>",
      },
    });

    const response = await invoke("GET");

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.data).not.toHaveProperty("html");
  });

  it("handles backend connectivity failures without exposing internal details", async () => {
    fetchMock.mockRejectedValueOnce(
      new TypeError("private-network-detail"),
    );

    const response = await invoke("GET");

    expect(response.status).toBeGreaterThanOrEqual(
      500,
    );

    expect(response.status).toBeLessThan(600);

    expect(await response.text()).not.toContain(
      "private-network-detail",
    );
  });
});