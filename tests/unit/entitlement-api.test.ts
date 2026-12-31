import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  EntitlementApiError,
  getWebsiteEntitlement,
} from "@/api/entitlements/entitlement.api";

import {
  createEntitlement,
  createEntitlementResponse,
  websiteId,
} from "../fixtures/entitlement.fixture";

const endpoint =
  `/api/website-drafts/${websiteId}/entitlement`;

describe("Website entitlement API", () => {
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
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("retrieves a free website entitlement", async () => {
    respond(createEntitlementResponse());

    const result =
      await getWebsiteEntitlement(websiteId);

    expect(result).toEqual(
      createEntitlement(),
    );

    expect(fetchMock).toHaveBeenCalledWith(
      endpoint,

      expect.objectContaining({
        method: "GET",

        headers: {
          Accept: "application/json",
        },

        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
      }),
    );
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

      const result =
        await getWebsiteEntitlement(websiteId);

      expect(result.tier).toBe(tier);
      expect(result.isPaid).toBe(true);

      expect(
        result.features.canRemoveBranding,
      ).toBe(true);
    },
  );

  it("forwards the abort signal", async () => {
    respond(createEntitlementResponse());

    const controller = new AbortController();

    await getWebsiteEntitlement(
      websiteId,
      controller.signal,
    );

    expect(fetchMock).toHaveBeenCalledWith(
      endpoint,

      expect.objectContaining({
        signal: controller.signal,
      }),
    );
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
      await expect(
        getWebsiteEntitlement(id),
      ).rejects.toMatchObject({
        status: 400,
      });

      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it.each([401, 403, 404, 429, 503])(
    "handles HTTP %i responses",
    async (status) => {
      respond({}, status);

      await expect(
        getWebsiteEntitlement(websiteId),
      ).rejects.toMatchObject({
        status,
      });
    },
  );

  it("rejects unknown website tiers", async () => {
    respond({
      success: true,

      data: {
        ...createEntitlement(),
        tier: "ENTERPRISE",
      },
    });

    await expect(
      getWebsiteEntitlement(websiteId),
    ).rejects.toMatchObject({
      status: 502,
    });
  });

  it("rejects inconsistent paid flags", async () => {
    respond({
      success: true,

      data: {
        ...createEntitlement(),
        isPaid: true,
      },
    });

    await expect(
      getWebsiteEntitlement(websiteId),
    ).rejects.toMatchObject({
      status: 502,
    });
  });

  it("rejects paid tiers marked as free", async () => {
    respond({
      success: true,

      data: {
        ...createEntitlement("GET_ONLINE"),
        isPaid: false,
      },
    });

    await expect(
      getWebsiteEntitlement(websiteId),
    ).rejects.toMatchObject({
      status: 502,
    });
  });

  it("rejects another website's entitlement", async () => {
    respond({
      success: true,

      data: {
        ...createEntitlement(),
        websiteDraftId: "another-draft",
      },
    });

    await expect(
      getWebsiteEntitlement(websiteId),
    ).rejects.toMatchObject({
      status: 502,
    });
  });

  it("rejects missing feature permissions", async () => {
    respond({
      success: true,

      data: {
        ...createEntitlement(),
        features: {},
      },
    });

    await expect(
      getWebsiteEntitlement(websiteId),
    ).rejects.toBeInstanceOf(
      EntitlementApiError,
    );
  });

  it.each([0, -1, 1.5])(
    "rejects invalid page allowances of %i",
    async (maxPages) => {
      const entitlement = createEntitlement();

      respond({
        success: true,

        data: {
          ...entitlement,

          features: {
            ...entitlement.features,
            maxPages,
          },
        },
      });

      await expect(
        getWebsiteEntitlement(websiteId),
      ).rejects.toMatchObject({
        status: 502,
      });
    },
  );

  it("rejects invalid feature types", async () => {
    const entitlement = createEntitlement();

    respond({
      success: true,

      data: {
        ...entitlement,

        features: {
          ...entitlement.features,
          canRemoveBranding: "true",
        },
      },
    });

    await expect(
      getWebsiteEntitlement(websiteId),
    ).rejects.toMatchObject({
      status: 502,
    });
  });

  it("rejects unsuccessful response envelopes", async () => {
    respond({
      success: false,
      data: createEntitlement(),
    });

    await expect(
      getWebsiteEntitlement(websiteId),
    ).rejects.toMatchObject({
      status: 502,
    });
  });

  it("rejects invalid JSON responses", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response("invalid-json", {
        status: 200,
      }),
    );

    await expect(
      getWebsiteEntitlement(websiteId),
    ).rejects.toMatchObject({
      status: 502,
    });
  });

  it("propagates network failures", async () => {
    fetchMock.mockRejectedValueOnce(
      new Error("Network unavailable"),
    );

    await expect(
      getWebsiteEntitlement(websiteId),
    ).rejects.toThrow("Network unavailable");
  });
});