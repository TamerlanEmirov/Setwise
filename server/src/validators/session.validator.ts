import { z } from "zod";

export const createSessionSchema = z.object({
  performedAt: z
    .iso
    .datetime()
    .transform((value) => new Date(value))
    .optional(),

  notes: z.string().trim().max(1000).nullable().optional(),
});

export const updateSessionSchema = z
  .object({
    performedAt: z
      .iso
      .datetime()
      .transform((value) => new Date(value))
      .optional(),

    notes: z.string().trim().max(1000).nullable().optional(),
  })
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    {
      message: "At least one field must be provided",
    },
  );