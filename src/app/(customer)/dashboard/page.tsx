import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import {
  Loader2,
  WifiOff,
} from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";

import {
  CustomerDashboard,
} from "@/features/dashboard/components/customer-dashboard";

import {
  EmailVerificationBanner,
} from "@/features/auth/components/email-verification-banner";

import {
  getServerCustomer,
} from "@/lib/server/current-customer";

import type {
  Customer,
} from "@/api/auth/auth.contract";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

function DashboardLoading() {
  return (
    <div
      role="status"
      className="flex min-h-64 flex-col items-center justify-center gap-4"
    >
      <Loader2 className="size-6 animate-spin text-primary" />

      <p className="text-sm text-muted-foreground">
        Loading your dashboard...
      </p>
    </div>
  );
}

function DashboardUnavailable() {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border bg-background p-8 text-center">
      <WifiOff className="size-8 text-muted-foreground" />

      <h2 className="text-xl font-semibold">
        Dashboard unavailable
      </h2>

      <p className="max-w-md text-sm text-muted-foreground">
        We couldn&apos;t verify your session.
        Please try again.
      </p>

      <form action="/dashboard" method="get">
        <Button type="submit">
          Retry
        </Button>
      </form>
    </div>
  );
}

async function DashboardContent() {
  let customer: Customer | null;

  try {
    customer = await getServerCustomer();
  } catch {
    return <DashboardUnavailable />;
  }

  if (!customer) {
    redirect("/login");
  }

  return (
    <>
      {!customer.emailVerifiedAt && (
        <EmailVerificationBanner
          key={customer.id}
          email={customer.email}
        />
      )}

      <CustomerDashboard
        customer={customer}
      />
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b bg-background">
        <Container className="flex min-h-20 items-center">
          <Logo />
        </Container>
      </header>

      <main>
        <Container className="py-10 md:py-16">
          <Suspense fallback={<DashboardLoading />}>
            <DashboardContent />
          </Suspense>
        </Container>
      </main>

      <footer className="px-4 py-6 text-center text-xs text-muted-foreground">
        Tedtek Solutions. All rights reserved.
      </footer>
    </div>
  );
}