import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email().max(254));

export const registerSchema = z.object({
  firstName: z.string().trim().min(1).max(80),

  lastName: z.string().trim().min(1).max(80),

  email: emailSchema,

  password: z
    .string()
    .min(15, "Password must contain at least 15 characters.")
    .max(128),
}).strict();

export const loginSchema = z.object({
  email: emailSchema,

  password: z
    .string()
    .min(1, "Password is required.")
    .max(128),
}).strict();

export const customerSchema = z.object({
  id: z.string().min(1),

  firstName: z.string(),

  lastName: z.string(),

  email: z.email(),

  emailVerifiedAt: z.iso.datetime().nullable(),
});

export const authResponseSchema = z.object({
  success: z.literal(true),

  message: z.string(),

  data: z.object({
    customer: customerSchema,
  }),
});

export const logoutResponseSchema = z.object({
  success: z.literal(true),

  message: z.string(),

  data: z.null(),
});

export const authErrorSchema = z.object({
  success: z.literal(false),

  message: z.string(),
});

export type RegisterInput = z.infer<
  typeof registerSchema
>;

export type LoginInput = z.infer<
  typeof loginSchema
>;

export type Customer = z.infer<
  typeof customerSchema
>;

export type AuthResponse = z.infer<
  typeof authResponseSchema
>;