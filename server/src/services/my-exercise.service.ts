import prisma from "../lib/prisma";


export async function addExerciseToMyExercises(
  clerkId: string,
  exerciseId: string,
) {
  // 1. Clerk ID vasitəsilə istifadəçini database-dən tapırıq.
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

  // 2. Exercise-in mövcudluğunu və istifadəçinin
  // onu əlavə etmək hüququnun olub-olmadığını yoxlayırıq.
  const exercise = await prisma.exercise.findFirst({
    where: {
      id: exerciseId,
      isArchived: false,
      OR: [
        { createdById: null },
        { createdById: user.id },
      ],
    },
    select: {
      id: true,
    },
  });

  if (!exercise) {
    throw new Error("EXERCISE_NOT_FOUND");
  }

  // 3. İstifadəçi ilə exercise arasında əlaqə yaradırıq.
  // Eyni exercise artıq əlavə edilibsə, ikinci dəfə yaratmırıq.
  const userExercise = await prisma.userExercise.upsert({
    where: {
      userId_exerciseId: {
        userId: user.id,
        exerciseId: exercise.id,
      },
    },
    update: {},
    create: {
      userId: user.id,
      exerciseId: exercise.id,
    },
    include: {
      exercise: {
        include: {
          muscles: {
            include: {
              muscleGroup: true,
            },
          },
        },
      },
    },
  });

  return userExercise;
}


export async function getMyExercises(clerkId: string) {
  // 1. Clerk ID vasitəsilə istifadəçini tapırıq.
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

  // 2. İstifadəçinin əlavə etdiyi exercise-ləri tapırıq.
  const userExercises = await prisma.userExercise.findMany({
    where: {
      userId: user.id,
      exercise: {
        isArchived: false,
      },
    },
    include: {
      exercise: {
        include: {
          muscles: {
            include: {
              muscleGroup: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // 3. Frontend-ə yalnız Exercise obyektlərini qaytarırıq.
  return userExercises.map((userExercise) => userExercise.exercise);
};

export async function removeMyExercise(
  clerkId: string,
  exerciseId: string,
) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) throw new Error("USER_NOT_FOUND");

  const result = await prisma.userExercise.deleteMany({
    where: {
      userId: user.id,
      exerciseId,
    },
  });

  if (result.count === 0) {
    throw new Error("EXERCISE_NOT_IN_COLLECTION");
  }

  return { message: "Exercise removed from your collection" };
}