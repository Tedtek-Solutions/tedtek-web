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
} from "@/app/api/website-drafts/[id]/entitlement/route";

import {
  validSessionToken,
} from "../fixtures/auth.fixture";

import {
  createEntitlement,
  createEntitlementResponse,
  websiteId,
} from "../fixtures/entitlement.fixture";

const origin = "http://localhost:3000";

const backendUrl = "http://localhost:4000";

interface RequestOptions {
  id?: string;
  authenticated?: boolean;
}

function invoke({
  id = websiteId,
  authenticated = true,
}: RequestOptions = {}) {
  const headers = new Headers();

  if (authenticated) {
    headers.set(
      "Cookie",
      `tedtek_session=${validSessionToken}`,
    );
  }

  const request = new NextRequest(
    `${origin}/api/website-drafts/${encodeURIComponent(id)}/entitlement`,
    {
      method: "GET",
      headers,
    },
  );

  return GET(request, {
    params: Promise.resolve({ id }),
  });
}

describe("Website entitlement route", () => {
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

    vi.stubEnv(
      "WPF_API_URL",
      backendUrl,
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("retrieves a free website entitlement", async () => {
    respond(createEntitlementResponse());

    const response = await invoke();

    expect(response.status).toBe(200);

    expect(await response.json()).toEqual(
      createEntitlementResponse(),
    );

    expect(
      response.headers.get("cache-control"),
    ).toBe("no-store");
  });

  it.each([
    "GET_ONLINE",
    "BUSINESS_PRO",
    "BUSINESS_GROWTH",
  ] as const)(
    "retrieves %s entitlements",
    async (tier) => {
      respond(
        createEntitlementResponse(tier),
      );

      const response = await invoke();

      expect(response.status).toBe(200);

      expect(await response.json()).toEqual(
        createEntitlementResponse(tier),
      );
    },
  );

  it("requires authentication", async () => {
    const response = await invoke({
      authenticated: false,
    });

    expect(response.status).toBe(401);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("forwards requests to the correct backend endpoint", async () => {
    respond(createEntitlementResponse());

    await invoke();

    expect(fetchMock).toHaveBeenCalledWith(
      new URL(
        `/v1/website-drafts/${websiteId}/entitlement`,
        backendUrl,
      ),

      expect.objectContaining({
        method: "GET",
        cache: "no-store",
        redirect: "error",
      }),
    );
  });

  it("forwards the authenticated session", async () => {
    respond(createEntitlementResponse());

    await invoke();

    const headers = new Headers(
      fetchMock.mock.calls[0][1]?.headers,
    );

    expect(
      headers.get("Authorization"),
    ).toBe(`Bearer ${validSessionToken}`);

    expect(headers.has("Cookie")).toBe(false);
  });

  it.each([
    "",
    "invalid.id",
    "draft/another",
    "draft 1",
    "a".repeat(129),
  ])(
    "rejects invalid website identifier %s",
    async (id) => {
      const response = await invoke({ id });

      expect(response.status).toBe(400);

      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("handles expired authentication", async () => {
    respond({}, 401);

    const response = await invoke();

    expect(response.status).toBe(401);
  });

  it("handles forbidden access", async () => {
    respond({}, 403);

    const response = await invoke();

    expect(response.status).toBe(403);
  });

  it("handles websites owned by another customer", async () => {
    respond({}, 404);

    const response = await invoke();

    expect(response.status).toBe(404);
  });

  it("handles rate limiting", async () => {
    respond({}, 429);

    const response = await invoke();

    expect(response.status).toBe(429);
  });

  it("rejects mismatched website identifiers", async () => {
    respond({
      success: true,

      data: {
        ...createEntitlement(),
        websiteDraftId: "another-website",
      },
    });

    const response = await invoke();

    expect(response.status).toBe(502);
  });

  it("rejects unknown tiers", async () => {
    respond({
      success: true,

      data: {
        ...createEntitlement(),
        tier: "UNKNOWN",
      },
    });

    const response = await invoke();

    expect(response.status).toBe(502);
  });

  it("rejects inconsistent entitlement flags", async () => {
    respond({
      success: true,

      data: {
        ...createEntitlement(),
        isPaid: true,
      },
    });

    const response = await invoke();

    expect(response.status).toBe(502);
  });

  it("rejects malformed backend responses", async () => {
    respond({
      success: true,
      data: null,
    });

    const response = await invoke();

    expect(response.status).toBe(502);
  });

  it("rejects missing feature permissions", async () => {
    respond({
      success: true,

      data: {
        ...createEntitlement(),
        features: {},
      },
    });

    const response = await invoke();

    expect(response.status).toBe(502);
  });

  it("removes internal entitlement properties", async () => {
    respond({
      success: true,

      data: {
        ...createEntitlement(),

        customerId: "customer-1",
        source: "MANUAL",
        paymentReference: "internal-reference",
      },
    });

    const response = await invoke();

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.data).not.toHaveProperty(
      "customerId",
    );

    expect(body.data).not.toHaveProperty(
      "source",
    );

    expect(body.data).not.toHaveProperty(
      "paymentReference",
    );
  });

  it("does not expose session credentials", async () => {
    respond(createEntitlementResponse());

    const response = await invoke();

    const text = await response.text();

    expect(text).not.toContain(
      validSessionToken,
    );

    expect(
      response.headers.get("set-cookie"),
    ).toBeNull();
  });

  it("handles missing backend configuration", async () => {
    vi.stubEnv("WPF_API_URL", "");

    const response = await invoke();

    expect(response.status).toBe(503);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("handles backend failures safely", async () => {
    respond(
      {
        message: "Internal database failure",
      },
      500,
    );

    const response = await invoke();

    expect(response.status).toBe(502);

    expect(await response.text()).not.toContain(
      "Internal database failure",
    );
  });

  it("handles backend connectivity failures", async () => {
    fetchMock.mockRejectedValueOnce(
      new Error("Internal network failure"),
    );

    const response = await invoke();

    expect(response.status).toBe(502);

    expect(await response.text()).not.toContain(
      "Internal network failure",
    );
  });
});