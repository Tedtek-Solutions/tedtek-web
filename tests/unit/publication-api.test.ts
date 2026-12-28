import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  getWebsitePublication,
  publishWebsite,
  unpublishWebsite,
  PublicationApiError,
} from "@/api/publishing/publication.api";

describe("Website publication API", () => {
  const websiteId = "draft-1";

  const endpoint =
    "/api/website-drafts/draft-1/publication";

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

  const fetchMock = vi.fn();

  function respond(
    body: unknown,
    status = 200,
  ) {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(body), {
        status,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    );
  }

  beforeEach(() => {
    fetchMock.mockReset();

    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("retrieves website publication metadata", async () => {
    respond({
      success: true,
      data: publication,
    });

    const result =
      await getWebsitePublication(websiteId);

    expect(result).toMatchObject({
      slug: "acme-solutions",
      status: "PUBLISHED",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      endpoint,
      expect.objectContaining({
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      }),
    );
  });

  it("returns null for a website that has never been published", async () => {
    respond({
      success: true,
      data: null,
    });

    await expect(
      getWebsitePublication(websiteId),
    ).resolves.toBeNull();
  });

  it("forwards the abort signal", async () => {
    const controller = new AbortController();

    respond({
      success: true,
      data: null,
    });

    await getWebsitePublication(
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

  it("rejects invalid website identifiers before sending a request", async () => {
    await expect(
      getWebsitePublication("draft/1"),
    ).rejects.toMatchObject({
      name: "PublicationApiError",
      status: 400,
      message: "Invalid website draft ID.",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("publishes a website", async () => {
    respond({
      success: true,
      data: publication,
    });

    const result = await publishWebsite(
      websiteId,
      "acme-solutions",
    );

    expect(result.status).toBe("PUBLISHED");

    expect(fetchMock).toHaveBeenCalledWith(
      endpoint,
      expect.objectContaining({
        method: "POST",
        credentials: "same-origin",
        headers: expect.objectContaining({
          Accept: "application/json",
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({
          slug: "acme-solutions",
        }),
      }),
    );
  });

  it("rejects invalid website addresses before sending a request", async () => {
    await expect(
      publishWebsite(websiteId, ""),
    ).rejects.toMatchObject({
      name: "PublicationApiError",
      status: 400,
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("handles publication conflicts", async () => {
    respond(
      {
        success: false,
        message: "This website address is unavailable.",
      },
      409,
    );

    await expect(
      publishWebsite(
        websiteId,
        "acme-solutions",
      ),
    ).rejects.toMatchObject({
      name: "PublicationApiError",
      status: 409,
      message: "This website address is unavailable.",
    });
  });

  it("handles expired authentication", async () => {
    respond(
      {
        success: false,
        message: "Authentication required.",
      },
      401,
    );

    await expect(
      getWebsitePublication(websiteId),
    ).rejects.toMatchObject({
      status: 401,
    });
  });

  it("handles websites that do not belong to the customer", async () => {
    respond(
      {
        success: false,
        message: "Website not found.",
      },
      404,
    );

    await expect(
      getWebsitePublication(websiteId),
    ).rejects.toMatchObject({
      status: 404,
    });
  });

  it("rejects invalid publication metadata", async () => {
    respond({
      success: true,
      data: {
        slug: "acme-solutions",
        status: "INVALID_STATUS",
      },
    });

    await expect(
      getWebsitePublication(websiteId),
    ).rejects.toBeInstanceOf(
      PublicationApiError,
    );
  });

  it("rejects malformed response envelopes", async () => {
    respond({
      unexpected: true,
    });

    await expect(
      getWebsitePublication(websiteId),
    ).rejects.toMatchObject({
      status: 502,
    });
  });

  it("rejects publication responses without confirmation", async () => {
    respond({
      success: true,
      data: null,
    });

    await expect(
      publishWebsite(
        websiteId,
        "acme-solutions",
      ),
    ).rejects.toMatchObject({
      status: 502,
    });
  });

  it("unpublishes a website", async () => {
    respond({
      success: true,
      data: {
        ...publication,
        status: "UNPUBLISHED",
      },
    });

    const result =
      await unpublishWebsite(websiteId);

    expect(result.status).toBe("UNPUBLISHED");

    expect(result.slug).toBe("acme-solutions");

    expect(fetchMock).toHaveBeenCalledWith(
      endpoint,
      expect.objectContaining({
        method: "DELETE",
        credentials: "same-origin",
        cache: "no-store",
      }),
    );
  });

  it("rejects unsuccessful unpublication", async () => {
    respond({
      success: true,
      data: publication,
    });

    await expect(
      unpublishWebsite(websiteId),
    ).rejects.toMatchObject({
      status: 502,
    });
  });

  it("propagates network failures", async () => {
    fetchMock.mockRejectedValueOnce(
      new TypeError("Network unavailable"),
    );

    await expect(
      getWebsitePublication(websiteId),
    ).rejects.toThrow("Network unavailable");
  });
});