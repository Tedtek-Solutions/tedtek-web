"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Globe, Loader2 } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";

import {
  getWebsitePublication,
  publishWebsite,
  unpublishWebsite,
} from "@/api/publishing/publication.api";

import type {
  WebsitePublication,
} from "@/api/publishing/publication.contract";

import { DeleteWebsiteDialog } from "./delete-website-dialog";

import {
  EmailVerificationBanner,
} from "@/features/auth/components/email-verification-banner";

interface WebsitePublicationPanelProps {
  websiteId: string;
  businessName: string;
  verificationEmail: string | null;
}

type PublicationState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      publication: WebsitePublication | null;
    };

function suggestSlug(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63)
    .replace(/-+$/g, "");
}

function getWebsiteUrl(slug: string): string {
  if (process.env.NODE_ENV === "development") {
    return `http://${slug}.localhost:3000`;
  }

  return `https://${slug}.tedtek.com.ng`;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export function WebsitePublicationPanel({
  websiteId,
  businessName,
  verificationEmail,
}: WebsitePublicationPanelProps) {
  const [state, setState] =
    useState<PublicationState>({
      status: "loading",
    });

  const [slug, setSlug] = useState(
    () => suggestSlug(businessName),
  );

  const [revision, setRevision] = useState(0);

  const [busy, setBusy] = useState<
    "publish" | "unpublish" | null
  >(null);

  const [error, setError] =
    useState<string | null>(null);

  const [notice, setNotice] =
    useState<string | null>(null);

  const mutationLock = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    getWebsitePublication(
      websiteId,
      controller.signal,
    )
      .then((publication) => {
        if (controller.signal.aborted) return;

        setState({
          status: "ready",
          publication,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        setState({
          status: "error",
          message: getErrorMessage(error),
        });
      });

    return () => controller.abort();
  }, [websiteId, revision]);

  function refresh() {
    if (mutationLock.current) return;

    setError(null);
    setNotice(null);
    setState({ status: "loading" });
    setRevision((current) => current + 1);
  }

  async function handlePublish() {
    if (
      verificationEmail !== null ||
      state.status !== "ready" ||
      mutationLock.current
    ) {
      return;
    }

    const requestedSlug =
      state.publication?.slug ?? slug.trim();

    mutationLock.current = true;

    setBusy("publish");
    setError(null);
    setNotice(null);

    try {
      const publication = await publishWebsite(
        websiteId,
        requestedSlug,
      );

      setState({
        status: "ready",
        publication,
      });

      setNotice("Your website has been published.");
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      mutationLock.current = false;
      setBusy(null);
    }
  }

  async function handleUnpublish() {
    if (
      state.status !== "ready" ||
      state.publication?.status !== "PUBLISHED" ||
      mutationLock.current
    ) {
      return;
    }

    if (
      !window.confirm(
        "Unpublish this website? Visitors will no longer be able to access it.",
      )
    ) {
      return;
    }

    mutationLock.current = true;

    setBusy("unpublish");
    setError(null);
    setNotice(null);

    try {
      const publication =
        await unpublishWebsite(websiteId);

      setState({
        status: "ready",
        publication,
      });

      setNotice("Your website has been unpublished.");
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      mutationLock.current = false;
      setBusy(null);
    }
  }

  if (state.status === "loading") {
    return (
      <section className="rounded-xl border bg-background p-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Checking publication status...
        </div>
      </section>
    );
  }

  if (state.status === "error") {
    return (
      <section className="space-y-4 rounded-xl border bg-background p-6">
        <h2 className="text-lg font-semibold">
          Website publishing
        </h2>

        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>

        <Button variant="outline" onClick={refresh}>
          Try again
        </Button>
      </section>
    );
  }

  const { publication } = state;

  const isPublished =
    publication?.status === "PUBLISHED";

  const currentSlug = publication?.slug ?? slug;

  const validSlug =
    /^(?=.{3,63}$)[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
      currentSlug,
    );

  return (
    <>
      <section
        className="space-y-6 rounded-xl border bg-background p-6"
        aria-busy={busy !== null}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Globe className="mt-1 size-5" />

            <div>
              <h2 className="text-lg font-semibold">
                Website publishing
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Manage your website address and control
                when your website is publicly accessible.
              </p>
            </div>
          </div>

          <span
            className={
              isPublished
                ? "rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800"
                : "rounded-full border px-3 py-1 text-xs font-medium"
            }
          >
            {isPublished
              ? "Published"
              : publication
                ? "Unpublished"
                : "Draft"}
          </span>
        </div>

        {verificationEmail !== null && (
          <EmailVerificationBanner
            email={verificationEmail}
          />
        )}

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handlePublish();
          }}
        >
          <div className="space-y-2">
            <label
              htmlFor="website-slug"
              className="text-sm font-medium"
            >
              Website address
            </label>

            <div className="flex overflow-hidden rounded-md border">
              <input
                id="website-slug"
                value={currentSlug}
                onChange={(event) =>
                  setSlug(
                    event.target.value.toLowerCase(),
                  )
                }
                readOnly={Boolean(publication)}
                disabled={busy !== null}
                maxLength={63}
                autoComplete="off"
                spellCheck={false}
                required
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                placeholder="your-business"
              />

              <span className="flex items-center border-l bg-muted px-3 text-sm text-muted-foreground">
                .tedtek.com.ng
              </span>
            </div>

            <p className="text-xs text-muted-foreground">
              {publication
                ? "Your website address is reserved and cannot currently be changed."
                : "Use 3–63 lowercase letters, numbers and hyphens. Your address is reserved after publishing."}
            </p>
          </div>

          <p className="text-sm text-muted-foreground">
            {isPublished
              ? "Publishing again updates your live website with the latest saved changes."
              : "Publishing makes your saved business information and contact details publicly accessible."}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              disabled={
                busy !== null ||
                !validSlug ||
                verificationEmail !== null
              }
            >
              {busy === "publish" && (
                <Loader2 className="size-4 animate-spin" />
              )}

              {busy === "publish"
                ? "Publishing..."
                : isPublished
                  ? "Publish changes"
                  : publication
                    ? "Publish again"
                    : "Publish website"}
            </Button>

            {isPublished && publication && (
              <a
                href={getWebsiteUrl(publication.slug)}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: "outline",
                })}
              >
                View live website

                <ExternalLink className="size-4" />
              </a>
            )}

            {isPublished && (
              <Button
                type="button"
                variant="outline"
                disabled={busy !== null}
                onClick={() => void handleUnpublish()}
              >
                {busy === "unpublish"
                  ? "Unpublishing..."
                  : "Unpublish"}
              </Button>
            )}
          </div>
        </form>

        {error && (
          <div className="space-y-3">
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>

            <Button
              type="button"
              variant="outline"
              disabled={busy !== null}
              onClick={refresh}
            >
              Refresh publication status
            </Button>
          </div>
        )}

        {notice && (
          <p
            role="status"
            className="text-sm text-green-700"
          >
            {notice}
          </p>
        )}
      </section>

      {!publication ? (
        <section className="space-y-4 rounded-xl border border-destructive/30 bg-background p-6">
          <h2 className="text-lg font-semibold">
            Danger zone
          </h2>

          <p className="text-sm text-muted-foreground">
            Permanently delete this website draft.
            This action cannot be undone.
          </p>

          <DeleteWebsiteDialog
            key={websiteId}
            websiteId={websiteId}
            businessName={businessName}
          />
        </section>
      ) : (
        <div className="rounded-xl border bg-background p-5 text-sm text-muted-foreground">
          Unpublishing your website preserves your
          reserved address. Permanent deletion is
          currently unavailable for websites with
          a publication record.
        </div>
      )}
    </>
  );
}