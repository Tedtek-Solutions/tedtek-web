import Link from "next/link";

import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label="Tedtek Solutions home"
      className={cn(
        "inline-flex items-center text-3xl font-bold tracking-tighter",
        className
      )}
    >
      tedtek<span className="text-primary">.</span>
    </Link>
  );
}