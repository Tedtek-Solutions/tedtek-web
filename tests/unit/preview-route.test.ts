import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { POST } from "@/app/api/website-preview/route";

import {
  validPreviewRequest,
  validPreviewResponse,
} from "../fixtures/website-preview.fixture";

vi.mock("next/server", () => ({
  NextResponse: Response,
}));

const endpoint =
  "http://localhost:3000/api/website-preview";

function createRequest(
  body: unknown = validPreviewRequest,
): Request {
  return new Request(endpoint, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(body),
  });
}

describe("Website preview route", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();

    vi.stubGlobal("fetch", fetchMock);

    vi.stubEnv(
      "WPF_API_URL",
      "http://localhost:4000",
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("forwards valid requests to WordPress Factory", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(validPreviewResponse),
    );

    const response = await POST(createRequest());

    expect(response.status).toBe(200);

    expect(await response.json()).toEqual(
      validPreviewResponse,
    );

    expect(fetchMock).toHaveBeenCalledWith(
      new URL(
        "http://localhost:4000/v1/generation/preview",
      ),

      expect.objectContaining({
        method: "POST",
        cache: "no-store",
        body: expect.any(String),
      }),
    );

    expect(
      response.headers.get("Cache-Control"),
    ).toBe("no-store");
  });

  it("rejects invalid website information", async () => {
    const response = await POST(
      createRequest({
        ...validPreviewRequest,
        services: [],
      }),
    );

    expect(response.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects malformed JSON", async () => {
    const request = new Request(endpoint, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: "{invalid-json",
    });

    const response = await POST(request);

    expect(response.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects unsupported content types", async () => {
    const request = new Request(endpoint, {
      method: "POST",

      headers: {
        "Content-Type": "text/plain",
      },

      body: "Unsupported content",
    });

    const response = await POST(request);

    expect(response.status).toBe(415);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects excessively large requests", async () => {
    const request = new Request(endpoint, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        content: "a".repeat(70_000),
      }),
    });

    const response = await POST(request);

    expect(response.status).toBe(413);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("handles missing backend configuration", async () => {
    vi.stubEnv("WPF_API_URL", "");

    const response = await POST(createRequest());

    expect(response.status).toBe(503);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("handles backend failures", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        {
          message: "Internal server error",
        },
        {
          status: 500,
        },
      ),
    );

    const response = await POST(createRequest());

    expect(response.status).toBe(502);
  });

  it("rejects invalid backend responses", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        success: true,
        data: {},
      }),
    );

    const response = await POST(createRequest());

    expect(response.status).toBe(502);
  });

  it("handles backend timeouts", async () => {
    fetchMock.mockRejectedValueOnce(
      new DOMException(
        "Request timed out",
        "TimeoutError",
      ),
    );

    const response = await POST(createRequest());

    expect(response.status).toBe(504);
  });
});