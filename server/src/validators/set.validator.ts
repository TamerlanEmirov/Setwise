
import { z } from "zod";

export const createSetSchema = z.object({
  setNumber: z.number().int().positive(),
  weightKg: z.number().min(0).max(99999.99),
  reps: z.number().int().positive(),
  rir: z.number().int().min(0).max(10).nullable().optional(),
  isWarmup: z.boolean().optional(),
});

export const updateSetSchema = z.object({
  setNumber: z.number().int().positive().optional(),
  weightKg: z.number().min(0).max(99999.99).optional(),
  reps: z.number().int().positive().optional(),
  rir: z.number().int().min(0).max(10).nullable().optional(),
  isWarmup: z.boolean().optional(),
}).refine(
  data => Object.values(data).some(value => value !== undefined),
  { message: "At least one field must be provided" }
);
