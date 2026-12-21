import { z } from "zod";

export const websiteDraftIdSchema = z
  .string()
  .min(1)
  .max(128)
  .regex(
    /^[A-Za-z0-9_-]+$/,
    "Invalid website draft ID.",
  );