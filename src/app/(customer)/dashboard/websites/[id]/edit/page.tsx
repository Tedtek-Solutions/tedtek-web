import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";

import {
  AlertCircle,
  Loader2,
} from "lucide-react";

import { Logo } from "@/components/shared/logo";

import {
  Container,
} from "@/components/shared/container";

import {
  buttonVariants,
} from "@/components/ui/button";

import {
  AuthRouteError,
} from "@/lib/server/auth-error";

import {
  getServerWebsiteDraft,
} from "@/lib/server/current-website-draft";

import {
  WebsiteEditor,
} from "@/features/website-drafts/components/website-editor";

import type {
  WebsiteDraft,
} from "@/api/website-drafts/website-draft.contract";

export const metadata: Metadata = {
  title: "Edit website",

  robots: {
    index: false,
    follow: false,
  },
};

interface WebsiteEditorPageProps {
  params: Promise<{
    id: string;
  }>;
}

interface EditorUnavailableProps {
  title: string;
  message: string;
}

function EditorUnavailable({
  title,
  message,
}: EditorUnavailableProps) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-xl space-y-4 rounded-xl border bg-background p-8 text-center"
    >
      <AlertCircle className="mx-auto size-8 text-muted-foreground" />

      <h1 className="text-xl font-semibold">
        {title}
      </h1>

      <p className="text-sm text-muted-foreground">
        {message}
      </p>

      <Link
        href="/dashboard"
        className={buttonVariants({
          variant: "outline",
        })}
      >
        Return to dashboard
      </Link>
    </div>
  );
}

async function EditorContent({
  params,
}: WebsiteEditorPageProps) {
  const { id } = await params;

  let website: WebsiteDraft;

  try {
    website =
      await getServerWebsiteDraft(id);
  } catch (error: unknown) {
    if (error instanceof AuthRouteError) {
      if (error.status === 401) {
        redirect("/login");
      }

      if (
        error.status === 404 ||
        error.status === 403
      ) {
        return (
          <EditorUnavailable
            title="Website not found"
            message="This website is unavailable or does not belong to your account."
          />
        );
      }
    }

    return (
      <EditorUnavailable
        title="Unable to load website"
        message="We couldn't retrieve your website information. Please try again."
      />
    );
  }

  return (
    <WebsiteEditor
      key={website.id}
      website={website}
    />
  );
}

function EditorLoading() {
  return (
    <div
      role="status"
      className="flex min-h-64 flex-col items-center justify-center gap-4"
    >
      <Loader2 className="size-8 animate-spin text-primary" />

      <p className="text-sm text-muted-foreground">
        Loading website editor...
      </p>
    </div>
  );
}

export default function WebsiteEditorPage({
  params,
}: WebsiteEditorPageProps) {
  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b bg-background">
        <Container className="flex min-h-20 items-center">
          <Logo />
        </Container>
      </header>

      <main>
        <Container className="py-10 md:py-16">
          <Suspense fallback={<EditorLoading />}>
            <EditorContent params={params} />
          </Suspense>
        </Container>
      </main>

      <footer className="px-4 py-6 text-center text-xs text-muted-foreground">
        Tedtek Solutions. All rights reserved.
      </footer>
    </div>
  );
}