import { z } from "zod";

export const forgotPasswordSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(
        z.email({
          error: "Enter a valid email address.",
        }).max(254),
      ),
  })
  .strict();

export const resetTokenSchema = z
  .string()
  .regex(
    /^[A-Za-z0-9_-]{43}$/,
    "Invalid password reset link.",
  );

export const recoveryPasswordSchema = z
  .string()
  .min(
    15,
    "Password must contain at least 15 characters.",
  )
  .max(
    128,
    "Password must not exceed 128 characters.",
  );

export const resetPasswordSchema = z
  .object({
    token: resetTokenSchema,

    password: recoveryPasswordSchema,
  })
  .strict();

export const resetPasswordFormSchema = z
  .object({
    password: recoveryPasswordSchema,

    confirmPassword: z
      .string()
      .min(1, "Please confirm your password."),
  })
  .strict()
  .refine(
    (data) =>
      data.password === data.confirmPassword,
    {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    },
  );

export const passwordRecoveryResponseSchema = z
  .object({
    success: z.literal(true),

    message: z.string().min(1),

    data: z.null(),
  })
  .strict();

export type ForgotPasswordInput = z.infer<
  typeof forgotPasswordSchema
>;

export type ResetPasswordInput = z.infer<
  typeof resetPasswordSchema
>;

export type ResetPasswordFormInput = z.infer<
  typeof resetPasswordFormSchema
>;

export type PasswordRecoveryResponse = z.infer<
  typeof passwordRecoveryResponseSchema
>;