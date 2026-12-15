import {
  previewErrorSchema,
  previewRequestSchema,
  previewResponseSchema,
  type PreviewRequest,
  type PreviewData,
} from "./preview.contract";

export async function generateWebsitePreview(
  payload: PreviewRequest,
  signal?: AbortSignal,
): Promise<PreviewData> {
  const validatedRequest =
    previewRequestSchema.safeParse(payload);

  if (!validatedRequest.success) {
    throw new Error(
      "Please check your website information.",
    );
  }

  const response = await fetch(
    "/api/website-preview",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },

      body: JSON.stringify(
        validatedRequest.data,
      ),

      cache: "no-store",

      signal,
    },
  );

  const body: unknown = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    const parsedError =
      previewErrorSchema.safeParse(body);

    throw new Error(
      parsedError.success
        ? parsedError.data.message
        : "Unable to generate your website preview.",
    );
  }

  const parsedResponse =
    previewResponseSchema.safeParse(body);

  if (!parsedResponse.success) {
    throw new Error(
      "An invalid website preview was received.",
    );
  }

  return parsedResponse.data.data;
}