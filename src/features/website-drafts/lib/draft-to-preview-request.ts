import {
  previewRequestSchema,
  type PreviewRequest,
} from "@/api/website-factory/preview.contract";

import type {
  WebsiteDraft,
} from "@/api/website-drafts/website-draft.contract";

export function draftToPreviewRequest(
  website: WebsiteDraft,
): PreviewRequest {
  return previewRequestSchema.parse({
    template: {
      id: website.templateId,

      version: website.templateVersion,
    },

    offerSlug: website.offerSlug,

    business: website.websiteInput.business,

    contact: website.websiteInput.contact,

    branding: website.websiteInput.branding,

    services: website.websiteInput.services,
  });
}