import { z } from "zod";

export const MAX_SERVICES = 6;

export const serviceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter a service name")
    .max(100),

  description: z
    .string()
    .trim()
    .min(10, "Provide at least 10 characters")
    .max(500),
});

export const servicesSchema = z.object({
  services: z
    .array(serviceSchema)
    .min(1, "Add at least one service")
    .max(MAX_SERVICES, "Add a maximum of six services"),
});

export type BusinessService = z.infer<typeof serviceSchema>;

export type ServicesInformation = z.infer<
  typeof servicesSchema
>;