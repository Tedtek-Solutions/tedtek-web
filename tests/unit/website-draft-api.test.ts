import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  saveWebsiteDraft,
  getWebsiteDrafts,
  WebsiteDraftApiError,
} from "@/api/website-drafts/website-draft.api";

import {
  validPreviewRequest,
} from "../fixtures/website-preview.fixture";

import {
  validWebsiteDraft,
  validWebsiteDraftResponse,
  validWebsiteDraftListResponse,
} from "../fixtures/website-draft.fixture";

describe("Website drafts API client", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();

    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("saves a website draft", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(validWebsiteDraftResponse, {
        status: 201,
      }),
    );

    await expect(
      saveWebsiteDraft(validPreviewRequest),
    ).resolves.toEqual(validWebsiteDraft);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/website-drafts",

      expect.objectContaining({
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      }),
    );
  });

  it("rejects invalid website information", async () => {
    await expect(
      saveWebsiteDraft({
        ...validPreviewRequest,
        services: [],
      }),
    ).rejects.toThrow();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("handles expired authentication sessions", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          success: false,
          message: "Authentication required.",
        },
        {
          status: 401,
        },
      ),
    );

    await expect(
      saveWebsiteDraft(validPreviewRequest),
    ).rejects.toMatchObject({
      status: 401,
      message: "Authentication required.",
    });
  });

  it("retrieves saved website drafts", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        validWebsiteDraftListResponse,
      ),
    );

    const result = await getWebsiteDrafts();

    expect(result).toEqual({
      data: [validWebsiteDraft],

      meta: {
        page: 1,
        limit: 20,
        total: 1,
        totalPages: 1,
      },
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/website-drafts?page=1&limit=20",

      expect.objectContaining({
        method: "GET",
      }),
    );
  });

  it("handles customers without saved websites", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        ...validWebsiteDraftListResponse,

        data: [],

        meta: {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0,
        },
      }),
    );

    const result = await getWebsiteDrafts();

    expect(result.data).toEqual([]);

    expect(result.meta.total).toBe(0);
  });

  it("rejects invalid pagination parameters", async () => {
    await expect(
      getWebsiteDrafts({
        page: 0,
        limit: 100,
      }),
    ).rejects.toThrow();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects malformed draft responses", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        success: true,
        data: {},
      }),
    );

    await expect(
      saveWebsiteDraft(validPreviewRequest),
    ).rejects.toBeInstanceOf(
      WebsiteDraftApiError,
    );
  });
});