import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";

import {
  Loader2,
  WifiOff,
} from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { Container } from "@/components/shared/container";

import {
  buttonVariants,
} from "@/components/ui/button";

import {
  getServerCustomer,
} from "@/lib/server/current-customer";

import {
  SavedWebsiteView,
} from "@/features/website-drafts/components/saved-website-view";

export const metadata: Metadata = {
  title: "My website",

  robots: {
    index: false,

    follow: false,
  },
};

interface WebsitePageProps {
  params: Promise<{
    id: string;
  }>;
}

async function WebsiteContent({
  params,
}: WebsitePageProps) {
  let customer: Awaited<
    ReturnType<typeof getServerCustomer>
  >;

  try {
    customer = await getServerCustomer();
  } catch {
    return (
      <div className="space-y-4 rounded-xl border bg-background p-8 text-center">
        <WifiOff className="mx-auto size-8 text-muted-foreground" />

        <h1 className="text-xl font-semibold">
          Website unavailable
        </h1>

        <p className="text-sm text-muted-foreground">
          We couldn&apos;t verify your session.
          Please try again.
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

  if (!customer) {
    redirect("/login");
  }

  const { id } = await params;

  return (
    <SavedWebsiteView
      key={`${customer.id}:${id}`}
      id={id}
      verificationEmail={
        process.env.REQUIRE_VERIFIED_EMAIL_TO_PUBLISH ===
          "true" && !customer.emailVerifiedAt
          ? customer.email
          : null
      }
    />
  );
}

function WebsiteLoading() {
  return (
    <div
      role="status"
      className="flex min-h-64 flex-col items-center justify-center gap-4"
    >
      <Loader2 className="size-8 animate-spin text-primary" />

      <p className="text-sm text-muted-foreground">
        Loading website...
      </p>
    </div>
  );
}

export default function WebsitePage({
  params,
}: WebsitePageProps) {
  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b bg-background">
        <Container className="flex min-h-20 items-center">
          <Logo />
        </Container>
      </header>

      <main>
        <Container className="py-10 md:py-16">
          <Suspense fallback={<WebsiteLoading />}>
            <WebsiteContent
              params={params}
            />
          </Suspense>
        </Container>
      </main>

      <footer className="px-4 py-6 text-center text-xs text-muted-foreground">
        Tedtek Solutions. All rights reserved.
      </footer>
    </div>
  );
}