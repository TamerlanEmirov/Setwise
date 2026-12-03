import prisma from "../lib/prisma";
import type { z } from "zod";
import { createExerciseSchema } from "../validators/exercise.validator";

import type { updateExerciseSchema } from "../validators/exercise.validator";

type UpdateExerciseInput = z.infer<typeof updateExerciseSchema>;
type CreateExerciseInput = z.infer<typeof createExerciseSchema>;
export async function getExercises(clerkId: string) {
  const user = await prisma.user.findUnique({
    where: {
      clerkId,
    },
    select: {
      id: true,
    },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const exercises = await prisma.exercise.findMany({
    where: {
      isArchived: false,
      OR: [
        { createdById: null },
        { createdById: user.id },
      ],
    },
    include: {
      muscles: {
        include: {
          muscleGroup: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return exercises;
}


export async function createExercise(
  clerkId: string,
  data: CreateExerciseInput,
) {
  // 1. Cari istifadəçini tapırıq
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  // 2. Muscle group ID-lərini çıxarırıq
  const muscleGroupIds = data.muscles.map(
    (muscle) => muscle.muscleGroupId,
  );

  // 3. Təkrar muscle group olub-olmadığını yoxlayırıq
  const uniqueMuscleGroupIds = new Set(muscleGroupIds);

  if (uniqueMuscleGroupIds.size !== muscleGroupIds.length) {
    throw new Error("DUPLICATE_MUSCLE_GROUP");
  }

  // 4. Bütün muscle group ID-lərinin bazada mövcudluğunu yoxlayırıq
  const existingMuscles = await prisma.muscleGroup.findMany({
    where: {
      id: { in: muscleGroupIds },
    },
    select: { id: true },
  });

  if (existingMuscles.length !== muscleGroupIds.length) {
    throw new Error("INVALID_MUSCLE_GROUP");
  }

  // 5. Exercise və əlaqələrini birlikdə yaradırıq
  const exercise = await prisma.exercise.create({
    data: {
      name: data.name,
      description: data.description,
      equipment: data.equipment,
      loadMode: data.loadMode,
      createdById: user.id,

      muscles: {
        create: data.muscles.map((muscle) => ({
          role: muscle.role,
          muscleGroup: {
            connect: {
              id: muscle.muscleGroupId,
            },
          },
        })),
      },

      // Exercise avtomatik istifadəçinin kolleksiyasına əlavə olunur
      userExercises: {
        create: {
          userId: user.id,
        },
      },
    },

    include: {
      muscles: {
        include: {
          muscleGroup: true,
        },
      },
    },
  });

  return exercise;
}

export async function archiveExercise(
  clerkId: string,
  exerciseId: string,
) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const exercise = await prisma.exercise.findFirst({
    where: {
      id: exerciseId,
      createdById: user.id,
      isArchived: false,
    },
  });

  if (!exercise) {
    throw new Error("EXERCISE_NOT_FOUND");
  }

  const archivedExercise = await prisma.exercise.update({
    where: {
      id: exercise.id,
    },
    data: {
      isArchived: true,
    },
  });

  return archivedExercise;
};

export async function updateExercise(
  clerkId: string,
  exerciseId: string,
  data: UpdateExerciseInput,
) {
  // 1. İstifadəçini tapırıq
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  // 2. Exercise-in həmin istifadəçiyə aid olduğunu yoxlayırıq
  const exercise = await prisma.exercise.findFirst({
    where: {
      id: exerciseId,
      createdById: user.id,
      isArchived: false,
    },
  });

  if (!exercise) {
    throw new Error("EXERCISE_NOT_FOUND");
  }

  // 3. Yeni ad başqa custom exercise ilə eyni olmamalıdır
  if (data.name) {
    const existingExercise = await prisma.exercise.findFirst({
      where: {
        name: data.name,
        createdById: user.id,
        id: { not: exerciseId },
      },
    });

    if (existingExercise) {
      throw new Error("EXERCISE_NAME_TAKEN");
    }
  }

  // 4. MuscleGroup ID-lərinin təkrarlanmadığını yoxlayırıq
  if (data.muscles) {
    const muscleGroupIds = data.muscles.map(
      (muscle) => muscle.muscleGroupId,
    );

    const uniqueIds = new Set(muscleGroupIds);

    if (uniqueIds.size !== muscleGroupIds.length) {
      throw new Error("DUPLICATE_MUSCLE_GROUP");
    }

    // 5. Göndərilən MuscleGroup ID-lərinin mövcudluğunu yoxlayırıq
    const existingMuscles = await prisma.muscleGroup.findMany({
      where: {
        id: { in: muscleGroupIds },
      },
      select: { id: true },
    });

    if (existingMuscles.length !== muscleGroupIds.length) {
      throw new Error("INVALID_MUSCLE_GROUP");
    }
  }

  // 6. Exercise məlumatlarını yeniləyirik
  const updatedExercise = await prisma.exercise.update({
    where: { id: exerciseId },

    data: {
      name: data.name,
      description: data.description,
      equipment: data.equipment,
      loadMode: data.loadMode,

      ...(data.muscles
        ? {
            muscles: {
              deleteMany: {},
              create: data.muscles.map((muscle) => ({
                role: muscle.role,
                muscleGroup: {
                  connect: { id: muscle.muscleGroupId },
                },
              })),
            },
          }
        : {}),
    },

    include: {
      muscles: {
        include: {
          muscleGroup: true,
        },
      },
    },
  });

  return updatedExercise;
}
      

        
export async function getExerciseById(
  clerkId: string,
  exerciseId: string,
) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const exercise = await prisma.exercise.findFirst({
    where: {
      id: exerciseId,
      isArchived: false,
      OR: [
        { createdById: null },
        { createdById: user.id },
      ],
      userExercises: {
        some: {
          userId: user.id,
        },
      },
    },
    include: {
      muscles: {
        include: {
          muscleGroup: true,
        },
      },
    },
  });

  if (!exercise) {
    throw new Error("EXERCISE_NOT_FOUND");
  }

  return exercise;
}