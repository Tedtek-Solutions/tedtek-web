const ROOT_DOMAIN = "tedtek.com.ng";

function getTenantLabel(host: string): string | null {
  const hostname = host
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "");

  const domains = [ROOT_DOMAIN];

  if (process.env.NODE_ENV === "development") {
    domains.push("localhost");
  }

  for (const domain of domains) {
    const suffix = `.${domain}`;

    if (
      hostname.endsWith(suffix) &&
      hostname !== `www.${domain}`
    ) {
      return hostname.slice(0, -suffix.length);
    }
  }

  return null;
}

export function isTenantHost(host: string): boolean {
  return getTenantLabel(host) !== null;
}

export function getTenantSlug(
  host: string,
): string | null {
  const slug = getTenantLabel(host);

  if (
    !slug ||
    !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(slug) ||
    slug.includes("--")
  ) {
    return null;
  }

  return slug;
}