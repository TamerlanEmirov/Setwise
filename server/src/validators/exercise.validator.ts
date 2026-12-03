import { z } from "zod";


export const createExerciseSchema = z
  .object({
    name: z.string().trim().min(2).max(50),

    description: z.string().trim().max(500).optional(),

    equipment: z.enum([
      "BARBELL",
      "DUMBBELL",
      "MACHINE",
      "CABLE",
      "BODYWEIGHT",
      "KETTLEBELL",
      "OTHER",
    ]),

    loadMode: z.enum([
      "TOTAL",
      "PER_HAND",
      "EXTERNAL",
    ]),

    muscles: z
      .array(
        z.object({
          muscleGroupId: z.string().min(1),
          role: z.enum(["PRIMARY", "SECONDARY"]),
        }),
      )
      .min(1)
      .refine(
        (muscles) =>
          muscles.filter((muscle) => muscle.role === "PRIMARY").length === 1,
        {
          message: "Exactly one primary muscle is required",
        },
      )
      .refine(
        (muscles) =>
          new Set(muscles.map((muscle) => muscle.muscleGroupId)).size ===
          muscles.length,
        {
          message: "Duplicate muscle groups are not allowed",
        },
      ),
  });


export const updateExerciseSchema = z
  .object({
    name: z.string().trim().min(2).max(50).optional(),

    description: z.string().trim().max(500).nullable().optional(),

    equipment: z
      .enum([
        "BARBELL",
        "DUMBBELL",
        "MACHINE",
        "CABLE",
        "BODYWEIGHT",
        "KETTLEBELL",
        "OTHER",
      ])
      .optional(),

    loadMode: z.enum(["TOTAL", "PER_HAND", "EXTERNAL"]).optional(),

    muscles: z
      .array(
        z.object({
          muscleGroupId: z.string().min(1),
          role: z.enum(["PRIMARY", "SECONDARY"]),
        }),
      )
      .min(1)
      .optional(),
  })
   .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    {
      message: "At least one field must be provided",
    },
  )
  .refine(
    (data) =>
      !data.muscles ||
      data.muscles.filter((muscle) => muscle.role === "PRIMARY").length === 1,
    {
      message: "Exactly one primary muscle is required",
      path: ["muscles"],
    },
  );