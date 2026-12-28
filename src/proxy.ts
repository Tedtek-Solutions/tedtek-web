import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  getTenantSlug,
  isTenantHost,
} from "@/lib/publishing/tenant-host";

export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const pathname = request.nextUrl.pathname;

  // Prevent direct access to our internal delivery route.
  if (
    pathname === "/tenant-sites" ||
    pathname.startsWith("/tenant-sites/")
  ) {
    return new NextResponse("Not found", {
      status: 404,
    });
  }

  if (!isTenantHost(host)) {
    return NextResponse.next();
  }

  const slug = getTenantSlug(host);

  if (!slug) {
    return new NextResponse("Website not found", {
      status: 404,
    });
  }

  if (
    request.method !== "GET" &&
    request.method !== "HEAD"
  ) {
    return new NextResponse("Method not allowed", {
      status: 405,
      headers: {
        Allow: "GET, HEAD",
      },
    });
  }

  if (pathname === "/robots.txt") {
    return new NextResponse(
      "User-agent: *\nAllow: /\n",
      {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
        },
      },
    );
  }

  // Free websites are single-page websites.
  if (pathname !== "/") {
    return new NextResponse("Not found", {
      status: 404,
    });
  }

  const url = request.nextUrl.clone();

  url.pathname = `/tenant-sites/${slug}`;
  url.search = "";

  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/:path*"],
};