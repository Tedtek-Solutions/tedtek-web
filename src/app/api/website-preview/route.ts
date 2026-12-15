import { NextResponse } from "next/server";

import {
  previewRequestSchema,
  previewResponseSchema,
  type PreviewError,
} from "@/api/website-factory/preview.contract";

const REQUEST_TIMEOUT_MS = 15_000;
const MAX_REQUEST_BYTES = 64 * 1024;

function errorResponse(
  message: string,
  status: number,
) {
  const body: PreviewError = {
    success: false,
    message,
  };

  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: Request) {
  const backendUrl = process.env.WPF_API_URL;

  if (!backendUrl) {
    console.error("WPF_API_URL is not configured.");

    return errorResponse(
      "Website preview is temporarily unavailable.",
      503,
    );
  }

  const contentType =
    request.headers.get("content-type");

  if (!contentType?.includes("application/json")) {
    return errorResponse(
      "Content type must be application/json.",
      415,
    );
  }

  const contentLength = Number(
    request.headers.get("content-length") ?? 0,
  );

  if (contentLength > MAX_REQUEST_BYTES) {
    return errorResponse(
      "The preview request is too large.",
      413,
    );
  }

  let body: unknown;

  try {
    const rawBody = await request.text();

    if (
      new TextEncoder().encode(rawBody).byteLength >
      MAX_REQUEST_BYTES
    ) {
      return errorResponse(
        "The preview request is too large.",
        413,
      );
    }

    body = JSON.parse(rawBody);
  } catch {
    return errorResponse(
      "Invalid JSON request.",
      400,
    );
  }

  const validatedRequest =
    previewRequestSchema.safeParse(body);

  if (!validatedRequest.success) {
    return errorResponse(
      "Please provide valid website information.",
      400,
    );
  }

  try {
    const endpoint = new URL(
      "/v1/generation/preview",
      backendUrl,
    );

    const response = await fetch(endpoint, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },

      body: JSON.stringify(validatedRequest.data),

      cache: "no-store",

      signal: AbortSignal.timeout(
        REQUEST_TIMEOUT_MS,
      ),
    });

    if (!response.ok) {
      console.error(
        "Website Factory preview request failed:",
        response.status,
      );

      if (response.status === 400) {
        return errorResponse(
          "The website information could not be accepted.",
          400,
        );
      }

      return errorResponse(
        "Unable to generate your website preview.",
        502,
      );
    }

    const responseBody: unknown =
      await response.json();

    const validatedResponse =
      previewResponseSchema.safeParse(responseBody);

    if (!validatedResponse.success) {
      console.error(
        "Website Factory returned an invalid response.",
      );

      return errorResponse(
        "An invalid website preview was received.",
        502,
      );
    }

    return NextResponse.json(
      validatedResponse.data,
      {
        status: 200,

        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.name === "TimeoutError"
    ) {
      return errorResponse(
        "Website generation timed out. Please try again.",
        504,
      );
    }

    console.error("Website preview request failed.");

    return errorResponse(
      "Website preview is temporarily unavailable. Please try again.",
      502,
    );
  }
}