import { createStore } from "zustand/vanilla";

import {
  deleteWebsiteDraft,
  WebsiteDraftApiError,
} from "@/api/website-drafts/website-draft.api";

type DeleteStatus =
  | "idle"
  | "deleting"
  | "deleted"
  | "error";

interface DeleteWebsiteState {
  isOpen: boolean;

  status: DeleteStatus;

  error: string | null;

  setOpen: (open: boolean) => void;

  confirmDelete: () => Promise<boolean>;
}

function getDeletionError(
  error: unknown,
): string {
  if (error instanceof WebsiteDraftApiError) {
    if (error.status === 401) {
      return "Your session has expired. Please sign in again.";
    }

    if (error.status === 404) {
      return "This website is no longer available. Close this dialog and refresh the page.";
    }

    return error.message;
  }

  return "Unable to confirm website deletion. Refresh the dashboard before retrying.";
}

export function createDeleteWebsiteStore(
  websiteId: string,

  deleteRequest: typeof deleteWebsiteDraft =
    deleteWebsiteDraft,
) {
  return createStore<DeleteWebsiteState>()(
    (set, get) => ({
      isOpen: false,

      status: "idle",

      error: null,

      setOpen: (open) => {
        const { status, isOpen } = get();

        if (
          status === "deleting" ||
          status === "deleted" ||
          isOpen === open
        ) {
          return;
        }

        set({
          isOpen: open,

          status: "idle",

          error: null,
        });
      },

      confirmDelete: async () => {
        const { isOpen, status } = get();

        if (
          !isOpen ||
          status === "deleting" ||
          status === "deleted"
        ) {
          return false;
        }

        set({
          status: "deleting",

          error: null,
        });

        try {
          await deleteRequest(websiteId);

          set({
            status: "deleted",

            error: null,
          });

          return true;
        } catch (error: unknown) {
          set({
            status: "error",

            error: getDeletionError(error),
          });

          return false;
        }
      },
    }),
  );
}