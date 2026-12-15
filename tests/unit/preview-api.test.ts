import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  generateWebsitePreview,
} from "@/api/website-factory/preview.api";

import {
  validPreviewRequest,
  validPreviewResponse,
} from "../fixtures/website-preview.fixture";

describe("Website preview API client", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("generates a website preview", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(validPreviewResponse),
    );

    const result =
      await generateWebsitePreview(validPreviewRequest);

    expect(result).toEqual(validPreviewResponse.data);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/website-preview",

      expect.objectContaining({
        method: "POST",
        cache: "no-store",
        body: expect.any(String),
      }),
    );

    const requestOptions = fetchMock.mock.calls[0][1];

    expect(
      JSON.parse(String(requestOptions?.body)),
    ).toEqual(validPreviewRequest);
  });

  it("rejects invalid requests before calling the API", async () => {
    await expect(
      generateWebsitePreview({
        ...validPreviewRequest,
        services: [],
      }),
    ).rejects.toThrow();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns the server error message", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          success: false,
          message: "Website generation failed.",
        },
        {
          status: 502,
        },
      ),
    );

    await expect(
      generateWebsitePreview(validPreviewRequest),
    ).rejects.toThrow("Website generation failed.");
  });

  it("rejects malformed successful responses", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        success: true,
        data: {},
      }),
    );

    await expect(
      generateWebsitePreview(validPreviewRequest),
    ).rejects.toThrow();
  });

  it("handles network failures", async () => {
    fetchMock.mockRejectedValueOnce(
      new Error("Network unavailable"),
    );

    await expect(
      generateWebsitePreview(validPreviewRequest),
    ).rejects.toThrow("Network unavailable");
  });

  it("passes the cancellation signal to fetch", async () => {
    const controller = new AbortController();

    fetchMock.mockResolvedValueOnce(
      Response.json(validPreviewResponse),
    );

    await generateWebsitePreview(
      validPreviewRequest,
      controller.signal,
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/website-preview",

      expect.objectContaining({
        signal: controller.signal,
      }),
    );
  });
});