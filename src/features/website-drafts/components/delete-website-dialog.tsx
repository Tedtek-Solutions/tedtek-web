"use client";

import {
  AlertTriangle,
  Loader2,
  Trash2,
} from "lucide-react";

import {
  Button,
} from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  useDeleteWebsite,
} from "../hooks/use-delete-website";

interface DeleteWebsiteDialogProps {
  websiteId: string;

  businessName: string;
}

export function DeleteWebsiteDialog({
  websiteId,
  businessName,
}: DeleteWebsiteDialogProps) {
  const {
    isOpen,
    isDeleting,
    isDeleted,
    isBusy,
    error,
    setOpen,
    confirmDelete,
  } = useDeleteWebsite(websiteId);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={setOpen}
    >
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="destructive"
            disabled={isBusy}
          />
        }
      >
        <Trash2 className="size-4" />

        Delete website
      </DialogTrigger>

      <DialogContent
        showCloseButton={false}
        className="sm:max-w-md"
        aria-busy={isBusy}
      >
        <DialogHeader>
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" />
          </div>

          <DialogTitle>
            Delete website?
          </DialogTitle>

          <DialogDescription>
            You are about to permanently delete
            the website draft for{" "}
            <strong>{businessName}</strong>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-sm text-muted-foreground">
          <p>
            All saved business information,
            services, contact details and
            branding associated with this
            draft will be deleted.
          </p>

          <p className="font-semibold text-foreground">
            This action cannot be undone.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        {isDeleted && (
          <p
            role="status"
            className="text-sm text-muted-foreground"
          >
            Website deleted. Returning to
            your dashboard...
          </p>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="destructive"
            disabled={isBusy}
            onClick={() => void confirmDelete()}
          >
            {isDeleting ? (
              <>
                <Loader2 className="size-4 animate-spin" />

                Deleting website...
              </>
            ) : isDeleted ? (
              "Website deleted"
            ) : (
              <>
                <Trash2 className="size-4" />

                Delete website
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}