import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { GET } from "@/app/tenant-sites/[slug]/route";

const html =
  "<!DOCTYPE html><html><body>Acme Solutions</body></html>";

function createRequest(
  host = "acme-solutions.tedtek.com.ng",
): Request {
  return new Request(`https://${host}/`, {
    headers: {
      host,
    },
  });
}

function createContext(
  slug = "acme-solutions",
) {
  return {
    params: Promise.resolve({ slug }),
  };
}

describe("Public website delivery", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();

    vi.stubGlobal("fetch", fetchMock);

    vi.stubEnv(
      "WPF_API_URL",
      "http://localhost:4000",
    );

    fetchMock.mockResolvedValue(
      Response.json({
        success: true,

        data: {
          slug: "acme-solutions",
          html,
          publishedAt: "2026-12-28T12:00:00.000Z",
        },
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("serves published HTML", async () => {
    const response = await GET(
      createRequest(),
      createContext(),
    );

    expect(response.status).toBe(200);

    expect(await response.text()).toBe(html);

    expect(
      response.headers.get("Content-Type"),
    ).toContain("text/html");

    expect(
      response.headers.get("Cache-Control"),
    ).toBe("no-store");

    expect(
      response.headers.get("Content-Security-Policy"),
    ).toContain("default-src 'none'");

    expect(
      response.headers.get("X-Frame-Options"),
    ).toBe("DENY");

    expect(fetchMock).toHaveBeenCalledWith(
      new URL(
        "http://localhost:4000/v1/public-websites/acme-solutions",
      ),
      expect.objectContaining({
        cache: "no-store",
        redirect: "error",
      }),
    );
  });

  it("rejects mismatched tenant hostnames", async () => {
    const response = await GET(
      createRequest("other-business.tedtek.com.ng"),
      createContext(),
    );

    expect(response.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects delivery from the main domain", async () => {
    const response = await GET(
      createRequest("tedtek.com.ng"),
      createContext(),
    );

    expect(response.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a mismatched backend website", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({
        success: true,

        data: {
          slug: "other-business",
          html,
          publishedAt: null,
        },
      }),
    );

    const response = await GET(
      createRequest(),
      createContext(),
    );

    expect(response.status).toBe(502);
  });

  it("returns 404 for unavailable websites", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(null, { status: 404 }),
    );

    const response = await GET(
      createRequest(),
      createContext(),
    );

    expect(response.status).toBe(404);
  });

  it("handles backend failures", async () => {
    fetchMock.mockRejectedValueOnce(
      new Error("Backend unavailable"),
    );

    const response = await GET(
      createRequest(),
      createContext(),
    );

    expect(response.status).toBe(502);
  });

  it("does not forward customer credentials", async () => {
    const request = new Request(
      "https://acme-solutions.tedtek.com.ng/",
      {
        headers: {
          host: "acme-solutions.tedtek.com.ng",
          cookie: "tedtek_session=private-session",
          authorization: "Bearer private-token",
        },
      },
    );

    await GET(request, createContext());

    const options = fetchMock.mock.calls[0]?.[1];

    const headers = new Headers(options?.headers);

    expect(headers.has("cookie")).toBe(false);

    expect(headers.has("authorization")).toBe(false);
  });
});