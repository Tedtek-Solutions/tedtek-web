import Link from "next/link";

import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";
import { navigation } from "@/config/navigation";

export function Footer() {
  return (
    <footer className="bg-brand-dark text-white">
      <Container className="py-16">
        <div className="grid gap-12 md:grid-cols-3">
          <div className="md:col-span-2">
            <Logo variant="dark" size="lg" />

            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-400">
              {siteConfig.description}
            </p>

            <p className="mt-5 text-sm text-slate-400">
              Technology built for business growth.
            </p>
          </div>

          <div>
            <h2 className="mb-5 text-sm font-semibold">
              Quick links
            </h2>

            <nav
              aria-label="Footer navigation"
              className="flex flex-col gap-3"
            >
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm text-slate-400 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8">
          <p className="text-sm text-slate-400">
            &copy; {siteConfig.name}. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}