import "server-only";

import { AuthRouteError } from "./auth-error";

export async function readJsonBody(
  request: Request,
  maxBytes = 64 * 1024,
): Promise<unknown> {
  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    throw new AuthRouteError(
      415,
      "Application/json is required.",
    );
  }

  const contentLength =
    request.headers.get("content-length");

  if (
    contentLength !== null &&
    Number(contentLength) > maxBytes
  ) {
    throw new AuthRouteError(
      413,
      "Request body is too large.",
    );
  }

  if (!request.body) {
    throw new AuthRouteError(
      400,
      "A JSON request body is required.",
    );
  }

  const reader = request.body.getReader();

  const decoder = new TextDecoder();

  let totalBytes = 0;
  let rawBody = "";

  try {
    while (true) {
      const { done, value } =
        await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > maxBytes) {
        await reader.cancel().catch(
          () => undefined,
        );

        throw new AuthRouteError(
          413,
          "Request body is too large.",
        );
      }

      rawBody += decoder.decode(value, {
        stream: true,
      });
    }

    rawBody += decoder.decode();
  } catch (error: unknown) {
    if (error instanceof AuthRouteError) {
      throw error;
    }

    throw new AuthRouteError(
      400,
      "Unable to read request body.",
    );
  } finally {
    reader.releaseLock();
  }

  try {
    return JSON.parse(rawBody) as unknown;
  } catch {
    throw new AuthRouteError(
      400,
      "Invalid JSON request.",
    );
  }
}