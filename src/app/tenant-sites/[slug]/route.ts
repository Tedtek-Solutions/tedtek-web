import { z } from "zod";

import {
  getTenantSlug,
} from "@/lib/publishing/tenant-host";

const publicWebsiteSchema = z.object({
  success: z.literal(true),

  data: z.object({
    slug: z.string(),
    html: z.string().min(1).max(256 * 1024),
    publishedAt: z.string().nullable(),
  }),
});

interface RouteContext {
  params: Promise<{
    slug: string;
  }>;
}

const RESPONSE_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",

  "Content-Security-Policy":
    "default-src 'none'; " +
    "style-src 'unsafe-inline'; " +
    "base-uri 'none'; " +
    "form-action 'none'; " +
    "frame-ancestors 'none'",

  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=()",
};

function errorResponse(
  message: string,
  status: number,
): Response {
  return new Response(message, {
    status,

    headers: {
      ...RESPONSE_HEADERS,
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}

export async function GET(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  const { slug } = await context.params;

  const host = request.headers.get("host") ?? "";

  if (getTenantSlug(host) !== slug) {
    return errorResponse("Website not found.", 404);
  }

  const backendUrl = process.env.WPF_API_URL;

  if (!backendUrl) {
    return errorResponse(
      "Website temporarily unavailable.",
      503,
    );
  }

  try {
    const endpoint = new URL(
      `/v1/public-websites/${encodeURIComponent(slug)}`,
      backendUrl,
    );

    const response = await fetch(endpoint, {
      headers: {
        Accept: "application/json",
      },

      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });

    if (response.status === 404) {
      return errorResponse("Website not found.", 404);
    }

    if (!response.ok) {
      return errorResponse(
        "Website temporarily unavailable.",
        502,
      );
    }

    const body: unknown = await response.json();

    const result = publicWebsiteSchema.safeParse(body);

    if (!result.success || result.data.data.slug !== slug) {
      return errorResponse(
        "Website temporarily unavailable.",
        502,
      );
    }

    return new Response(result.data.data.html, {
      status: 200,
      headers: RESPONSE_HEADERS,
    });
  } catch {
    return errorResponse(
      "Website temporarily unavailable.",
      502,
    );
  }
}