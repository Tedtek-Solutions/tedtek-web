import { z } from "zod";

import {
  websiteDraftIdSchema,
} from "@/api/website-drafts/website-draft-id";

const slugSchema = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/)
  .refine((slug) => !slug.includes("--"));

const requestedSlugSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9][A-Za-z0-9-]{1,61}[A-Za-z0-9]$/)
  .refine((slug) => !slug.includes("--"))
  .transform((slug) => slug.toLowerCase());

export const publishWebsiteSchema = z
  .object({
    slug: requestedSlugSchema,
  })
  .strict();

export const publicationSchema = z.object({
  id: z.string().min(1),

  websiteDraftId: websiteDraftIdSchema,

  slug: slugSchema,

  status: z.enum([
    "PUBLISHED",
    "UNPUBLISHED",
  ]),

  templateId: z.string().min(1),
  templateVersion: z.string().min(1),

  publishedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const publicationResponseSchema = z.object({
  success: z.literal(true),
  message: z.string().optional(),
  data: publicationSchema.nullable(),
});

export type WebsitePublication = z.infer<
  typeof publicationSchema
>;

export type PublishWebsiteInput = z.infer<
  typeof publishWebsiteSchema
>;