import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  createDeleteWebsiteStore,
} from "@/features/website-drafts/store/delete-website.store";

import {
  WebsiteDraftApiError,
} from "@/api/website-drafts/website-draft.api";

const websiteId = "website-draft-1";

function setup() {
  const deleteRequest =
    vi.fn<(id: string) => Promise<void>>();

  deleteRequest.mockResolvedValue(undefined);

  const store = createDeleteWebsiteStore(
    websiteId,
    deleteRequest,
  );

  return {
    store,
    deleteRequest,
  };
}

describe("Website deletion state", () => {
  it("starts with a closed confirmation dialog", () => {
    const { store } = setup();

    expect(store.getState().isOpen)
      .toBe(false);

    expect(store.getState().status)
      .toBe("idle");

    expect(store.getState().error)
      .toBeNull();
  });

  it("opens the dialog without deleting the website", () => {
    const {
      store,
      deleteRequest,
    } = setup();

    store.getState().setOpen(true);

    expect(store.getState().isOpen)
      .toBe(true);

    expect(deleteRequest)
      .not.toHaveBeenCalled();
  });

  it("prevents deletion without an open confirmation dialog", async () => {
    const {
      store,
      deleteRequest,
    } = setup();

    const result =
      await store.getState().confirmDelete();

    expect(result).toBe(false);

    expect(deleteRequest)
      .not.toHaveBeenCalled();
  });

  it("cancels deletion without calling the API", () => {
    const {
      store,
      deleteRequest,
    } = setup();

    store.getState().setOpen(true);

    store.getState().setOpen(false);

    expect(store.getState().isOpen)
      .toBe(false);

    expect(deleteRequest)
      .not.toHaveBeenCalled();
  });

  it("deletes the correct website after confirmation", async () => {
    const {
      store,
      deleteRequest,
    } = setup();

    store.getState().setOpen(true);

    const result =
      await store.getState().confirmDelete();

    expect(result).toBe(true);

    expect(deleteRequest)
      .toHaveBeenCalledWith(websiteId);

    expect(store.getState().status)
      .toBe("deleted");
  });

  it("prevents duplicate deletion requests and dismissal while deleting", async () => {
    const {
      store,
      deleteRequest,
    } = setup();

    let resolveRequest!: () => void;

    const pending = new Promise<void>(
      (resolve) => {
        resolveRequest = resolve;
      },
    );

    deleteRequest.mockReturnValueOnce(
      pending,
    );

    store.getState().setOpen(true);

    const firstRequest =
      store.getState().confirmDelete();

    expect(store.getState().status)
      .toBe("deleting");

    store.getState().setOpen(false);

    expect(store.getState().isOpen)
      .toBe(true);

    const secondRequest =
      await store.getState().confirmDelete();

    expect(secondRequest).toBe(false);

    expect(deleteRequest)
      .toHaveBeenCalledTimes(1);

    resolveRequest();

    await expect(firstRequest)
      .resolves.toBe(true);
  });

  it("preserves the dialog and displays API errors", async () => {
    const {
      store,
      deleteRequest,
    } = setup();

    deleteRequest.mockRejectedValueOnce(
      new WebsiteDraftApiError(
        502,
        "The service is unavailable.",
      ),
    );

    store.getState().setOpen(true);

    const result =
      await store.getState().confirmDelete();

    expect(result).toBe(false);

    expect(store.getState().status)
      .toBe("error");

    expect(store.getState().isOpen)
      .toBe(true);

    expect(store.getState().error)
      .toBe("The service is unavailable.");
  });

  it("allows retrying a failed deletion", async () => {
    const {
      store,
      deleteRequest,
    } = setup();

    deleteRequest.mockRejectedValueOnce(
      new Error("Network error"),
    );

    store.getState().setOpen(true);

    await expect(
      store.getState().confirmDelete(),
    ).resolves.toBe(false);

    await expect(
      store.getState().confirmDelete(),
    ).resolves.toBe(true);

    expect(deleteRequest)
      .toHaveBeenCalledTimes(2);

    expect(store.getState().status)
      .toBe("deleted");

    expect(store.getState().error)
      .toBeNull();
  });

  it("handles expired sessions", async () => {
    const {
      store,
      deleteRequest,
    } = setup();

    deleteRequest.mockRejectedValueOnce(
      new WebsiteDraftApiError(
        401,
        "Unauthorized",
      ),
    );

    store.getState().setOpen(true);

    await store.getState().confirmDelete();

    expect(store.getState().error)
      .toContain("session has expired");
  });

  it("handles websites that are no longer available", async () => {
    const {
      store,
      deleteRequest,
    } = setup();

    deleteRequest.mockRejectedValueOnce(
      new WebsiteDraftApiError(
        404,
        "Website not found",
      ),
    );

    store.getState().setOpen(true);

    await store.getState().confirmDelete();

    expect(store.getState().error)
      .toContain("no longer available");
  });

  it("prevents repeated deletion after success", async () => {
    const {
      store,
      deleteRequest,
    } = setup();

    store.getState().setOpen(true);

    await store.getState().confirmDelete();

    await expect(
      store.getState().confirmDelete(),
    ).resolves.toBe(false);

    expect(deleteRequest)
      .toHaveBeenCalledTimes(1);
  });

  it("clears previous errors when closing the dialog", async () => {
    const {
      store,
      deleteRequest,
    } = setup();

    deleteRequest.mockRejectedValueOnce(
      new Error("Network error"),
    );

    store.getState().setOpen(true);

    await store.getState().confirmDelete();

    store.getState().setOpen(false);

    expect(store.getState().error)
      .toBeNull();

    expect(store.getState().status)
      .toBe("idle");

    expect(store.getState().isOpen)
      .toBe(false);
  });
});