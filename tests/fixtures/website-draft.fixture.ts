import type {
  WebsiteDraft,
  WebsiteDraftListResponse,
} from "@/api/website-drafts/website-draft.contract";

import {
  validPreviewRequest,
} from "./website-preview.fixture";

export const validWebsiteDraft: WebsiteDraft = {
  id: "website-draft-1",

  offerSlug: validPreviewRequest.offerSlug,

  templateId:
    validPreviewRequest.template.id,

  templateVersion:
    validPreviewRequest.template.version,

  schemaVersion: 1,

  websiteInput: {
    business: validPreviewRequest.business,

    contact: validPreviewRequest.contact,

    branding: validPreviewRequest.branding,

    services: validPreviewRequest.services,
  },

  createdAt: "2026-12-16T09:00:00.000Z",

  updatedAt: "2026-12-16T09:00:00.000Z",
};

export const validWebsiteDraftResponse = {
  success: true,

  message: "Website draft created successfully.",

  data: validWebsiteDraft,
} as const;

export const validWebsiteDraftListResponse:
  WebsiteDraftListResponse = {
    success: true,

    message: "Website drafts retrieved successfully.",

    data: [validWebsiteDraft],

    meta: {
      page: 1,
      limit: 20,
      total: 1,
      totalPages: 1,
    },
  };