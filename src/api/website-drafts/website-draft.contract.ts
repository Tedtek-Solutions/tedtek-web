import { z } from "zod";

import {
  BUSINESS_MODERN_TEMPLATE,
  previewRequestSchema,
} from "@/api/website-factory/preview.contract";

export const saveWebsiteDraftSchema =
  previewRequestSchema;

export const websiteInputSchema = z.object({
  business: previewRequestSchema.shape.business,
  contact: previewRequestSchema.shape.contact,
  branding: previewRequestSchema.shape.branding,
  services: previewRequestSchema.shape.services,
});

export const websiteDraftSchema = z.object({
  id: z.string().min(1),

  offerSlug: z.literal("get-online"),

  templateId: z.literal(
    BUSINESS_MODERN_TEMPLATE.id,
  ),

  templateVersion: z.literal(
    BUSINESS_MODERN_TEMPLATE.version,
  ),

  schemaVersion: z.literal(1),

  websiteInput: websiteInputSchema,

  createdAt: z.iso.datetime(),

  updatedAt: z.iso.datetime(),
});

export const websiteDraftResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: websiteDraftSchema,
});

export const websiteDraftDeleteResponseSchema =
  z.object({
    success: z.literal(true),
    message: z.string(),
    data: z.null(),
  });

export const websiteDraftQuerySchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .max(10_000)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(50)
    .default(20),
});

export const websiteDraftPaginationSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

export const websiteDraftListResponseSchema =
  z.object({
    success: z.literal(true),
    message: z.string(),
    data: z.array(websiteDraftSchema),
    meta: websiteDraftPaginationSchema,
  });

export const websiteDraftErrorSchema = z.object({
  success: z.literal(false),
  message: z.string(),
});

export type SaveWebsiteDraftInput = z.infer<
  typeof saveWebsiteDraftSchema
>;

export type WebsiteInput = z.infer<
  typeof websiteInputSchema
>;

export type WebsiteDraft = z.infer<
  typeof websiteDraftSchema
>;

export type WebsiteDraftQuery = z.infer<
  typeof websiteDraftQuerySchema
>;

export type WebsiteDraftPagination = z.infer<
  typeof websiteDraftPaginationSchema
>;

export type WebsiteDraftListResponse = z.infer<
  typeof websiteDraftListResponseSchema
>;

export type WebsiteDraftList = Pick<
WebsiteDraftListResponse,
"data" | "meta"
>;

export type WebsiteDraftDeleteResponse = z.infer<
  typeof websiteDraftDeleteResponseSchema
>;