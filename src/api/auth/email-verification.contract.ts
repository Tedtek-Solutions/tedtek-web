import { z } from "zod";

export const verifyEmailSchema = z
  .object({
    token: z
      .string()
      .regex(/^[A-Za-z0-9_-]{43}$/),
  })
  .strict();

export const requestVerificationResponseSchema =
  z.object({
    success: z.literal(true),
    message: z.string(),

    data: z.object({
      alreadyVerified: z.boolean(),
    }),
  });

export const verifyEmailResponseSchema =
  z.object({
    success: z.literal(true),
    message: z.string(),
    data: z.null(),
  });

export type VerifyEmailInput = z.infer<
  typeof verifyEmailSchema
>;

export type RequestVerificationResponse = z.infer<
  typeof requestVerificationResponseSchema
>;

export type VerifyEmailResponse = z.infer<
  typeof verifyEmailResponseSchema
>;