import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  variant?: "default" | "dark" | "icon";
  size?: "sm" | "md" | "lg" | "xl";
  href?: string;
}

const sizes = {
  sm: 112,
  md: 148,
  lg: 180,
  xl: 220,
};

const iconSizes = {
  sm: 28,
  md: 36,
  lg: 44,
  xl: 56,
};

export function Logo({
  className,
  variant = "default",
  size = "md",
  href = "/",
}: LogoProps) {
  const isIcon = variant === "icon";

  const src =
    variant === "dark"
      ? "/brand/dark.png"
      : isIcon
        ? "/brand/icon.svg"
        : "/brand/logo.svg";

  const width = isIcon
    ? iconSizes[size]
    : sizes[size];

  const height = isIcon
    ? width
    : Math.round(width * (474 / 1783));

  return (
    <Link
      href={href}
      aria-label="Tedtek Solutions home"
      className={cn(
        "inline-flex shrink-0 items-center",
        className,
      )}
    >
      <Image
        src={src}
        alt="Tedtek Solutions"
        width={width}
        height={height}
        className="h-auto object-contain"
        unoptimized
      />
    </Link>
  );
}