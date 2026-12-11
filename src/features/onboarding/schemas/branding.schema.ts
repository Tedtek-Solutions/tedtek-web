import { z } from "zod";

const hexColor = z
  .string()
  .regex(
    /^#[0-9a-fA-F]{6}$/,
    "Enter a valid hexadecimal colour",
  );

export const brandingSchema = z.object({
  primaryColor: hexColor,
  secondaryColor: hexColor,
});

export type BrandingInformation = z.infer<
  typeof brandingSchema
>;

export const defaultBranding: BrandingInformation = {
  primaryColor: "#2563eb",
  secondaryColor: "#0b1120",
};