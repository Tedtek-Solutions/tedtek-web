import { z } from "zod";

export const businessSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your business name")
    .max(120),

  industry: z
    .string()
    .trim()
    .min(2, "Select your business industry")
    .max(100),

  location: z
    .string()
    .trim()
    .min(2, "Enter your business location")
    .max(150),

  description: z
    .string()
    .trim()
    .min(30, "Describe your business in at least 30 characters")
    .max(1500, "Description cannot exceed 1500 characters"),
});

export type BusinessInformation = z.infer<
  typeof businessSchema
>;