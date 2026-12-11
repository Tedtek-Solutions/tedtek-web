import type { ReactNode } from "react";

import Link from "next/link";

import { Logo } from "@/components/shared/logo";
import { Container } from "@/components/shared/container";

interface OnboardingLayoutProps {
  children: ReactNode;
}

export default function OnboardingLayout({
  children,
}: OnboardingLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <header className="border-b bg-background">
        <Container className="flex min-h-20 items-center justify-between gap-4">
          <Logo />

          <Link
            href="/pricing"
            className="text-sm font-medium text-muted-foreground hover:text-primary"
          >
            Exit setup
          </Link>
        </Container>
      </header>

      <main className="flex-1 px-4 py-12 md:py-20">
        {children}
      </main>

      <footer className="py-6 text-center text-xs text-muted-foreground">
        Tedtek Solutions
      </footer>
    </div>
  );
}