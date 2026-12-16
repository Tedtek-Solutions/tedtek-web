import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

import { Logo } from "@/components/shared/logo";
import { Container } from "@/components/shared/container";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({
  children,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <header className="border-b bg-background">
        <Container className="flex min-h-20 items-center justify-between gap-4">
          <Logo />

          <Link
            href="/"
            className="text-sm font-medium text-muted-foreground hover:text-primary"
          >
            Back to website
          </Link>
        </Container>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-sm sm:p-8">
          {children}
        </div>
      </main>

      <footer className="px-4 py-6 text-center text-xs text-muted-foreground">
        Tedtek Solutions. All rights reserved.
      </footer>
    </div>
  );
}