import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

type SectionProps = ComponentPropsWithoutRef<"section"> & {
  variant?: "default" | "muted" | "dark" | "brand";
};

const variants = {
  default: "bg-background text-foreground",
  muted: "bg-muted text-foreground",
  dark: "bg-brand-dark text-white",
  brand: "bg-primary text-primary-foreground",
} as const;

export function Section({
  children,
  className,
  variant = "default",
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        "py-16 md:py-24 lg:py-28",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}