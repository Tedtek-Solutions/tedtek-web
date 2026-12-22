import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  getServerWebsiteDraft,
} from "@/lib/server/current-website-draft";

import {
  AuthRouteError,
} from "@/lib/server/auth-error";

import {
  wpfRequest,
} from "@/lib/server/wpf-client";

import {
  validWebsiteDraft,
} from "../fixtures/website-draft.fixture";

import {
  validSessionToken,
} from "../fixtures/auth.fixture";

const { getCookie } = vi.hoisted(() => ({
  getCookie: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: getCookie,
  }),
}));

vi.mock("@/lib/server/wpf-client", () => ({
  wpfRequest: vi.fn(),
}));

const requestMock = vi.mocked(wpfRequest);

const draftId = validWebsiteDraft.id;

const response = {
  success: true,

  message: "Website draft retrieved successfully.",

  data: validWebsiteDraft,
};

describe("Website editor server loader", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    getCookie.mockReturnValue({
      name: "tedtek_session",
      value: validSessionToken,
    });

    requestMock.mockResolvedValue(response);
  });

  it("retrieves the authenticated customer's website", async () => {
    const result =
      await getServerWebsiteDraft(draftId);

    expect(result).toEqual(
      validWebsiteDraft,
    );

    expect(getCookie).toHaveBeenCalledWith(
      "tedtek_session",
    );

    expect(requestMock).toHaveBeenCalledWith(
      `/v1/website-drafts/${draftId}`,
      {
        method: "GET",
        token: validSessionToken,
      },
    );
  });

  it("rejects requests without an authenticated session", async () => {
    getCookie.mockReturnValue(undefined);

    await expect(
      getServerWebsiteDraft(draftId),
    ).rejects.toMatchObject({
      status: 401,
    });

    expect(requestMock).not.toHaveBeenCalled();
  });

  it("rejects malformed session tokens", async () => {
    getCookie.mockReturnValue({
      value: "invalid-token",
    });

    await expect(
      getServerWebsiteDraft(draftId),
    ).rejects.toMatchObject({
      status: 401,
    });

    expect(requestMock).not.toHaveBeenCalled();
  });

  it("rejects invalid website identifiers", async () => {
    await expect(
      getServerWebsiteDraft("../invalid"),
    ).rejects.toMatchObject({
      status: 404,
    });

    expect(requestMock).not.toHaveBeenCalled();
  });

  it("preserves backend ownership-related errors", async () => {
    requestMock.mockRejectedValueOnce(
      new AuthRouteError(
        404,
        "Website draft not found.",
      ),
    );

    await expect(
      getServerWebsiteDraft(draftId),
    ).rejects.toMatchObject({
      status: 404,
    });
  });

  it("rejects a response containing a different website ID", async () => {
    requestMock.mockResolvedValueOnce({
      ...response,

      data: {
        ...validWebsiteDraft,
        id: "different-website",
      },
    });

    await expect(
      getServerWebsiteDraft(draftId),
    ).rejects.toMatchObject({
      status: 502,
    });
  });

  it("rejects malformed website responses", async () => {
    requestMock.mockResolvedValueOnce({
      success: true,
      data: {},
    });

    await expect(
      getServerWebsiteDraft(draftId),
    ).rejects.toMatchObject({
      status: 502,
    });
  });
});