import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { navigation } from "@/config/navigation";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <Container className="flex min-h-20 items-center justify-between gap-4">
        <Logo />

        <nav
          aria-label="Main navigation"
          className="flex items-center gap-4 sm:gap-8"
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/#solutions"
          className="hidden items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 md:inline-flex"
        >
          Explore solutions
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </Container>
    </header>
  );
}