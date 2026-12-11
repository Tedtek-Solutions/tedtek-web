import { z } from "zod";

const optionalPhone = z
  .string()
  .trim()
  .regex(
    /^(?:\+[1-9]\d{7,14})?$/,
    "Use international format, e.g. +2348012345678",
  );

export const contactSchema = z
  .object({
    email: z
      .string()
      .trim()
      .pipe(
        z.union([
          z.literal(""),
          z.email("Enter a valid email address"),
        ]),
      ),

    phone: optionalPhone,

    whatsapp: optionalPhone,
  })
  .refine(
    (data) =>
      Boolean(data.email || data.phone || data.whatsapp),
    {
      message: "Provide at least one contact method",
      path: ["email"],
    },
  );

export type ContactInformation = z.infer<
  typeof contactSchema
>;