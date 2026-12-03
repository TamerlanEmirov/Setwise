
import prisma from "../lib/prisma";

type CreateWeeklyPlanInput = {
  exerciseId: string;
  dayOfWeek: number;
};

type UpdateWeeklyPlanInput = {
  dayOfWeek?: number;
  order?: number;
};

async function getUserId(clerkId: string) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) throw new Error("USER_NOT_FOUND");

  return user.id;
}

function validateDay(dayOfWeek: number) {
  if (!Number.isInteger(dayOfWeek) || dayOfWeek < 1 || dayOfWeek > 7) {
    throw new Error("INVALID_DAY_OF_WEEK");
  }
}

export async function getWeeklyPlan(clerkId: string) {
  const userId = await getUserId(clerkId);

  return prisma.weeklyPlanItem.findMany({
    where: { userId },
    include: {
      exercise: {
        select: {
          id: true,
          name: true,
          equipment: true,
          loadMode: true,
          videoUrl: true,
          muscles: {
            include: {
              muscleGroup: true,
            },
          },
        },
      },
    },
    orderBy: [{ dayOfWeek: "asc" }, { order: "asc" }],
  });
}

export async function addWeeklyPlanItem(
  clerkId: string,
  input: CreateWeeklyPlanInput,
) {
  const userId = await getUserId(clerkId);

  validateDay(input.dayOfWeek);

  // Only exercises already added to My Exercises can be planned.
  const exercise = await prisma.exercise.findFirst({
    where: {
      id: input.exerciseId,
      isArchived: false,
      userExercises: {
        some: { userId },
      },
    },
    select: { id: true },
  });

  if (!exercise) throw new Error("EXERCISE_NOT_FOUND");

  const lastItem = await prisma.weeklyPlanItem.findFirst({
    where: { userId, dayOfWeek: input.dayOfWeek },
    orderBy: { order: "desc" },
    select: { order: true },
  });

  return prisma.weeklyPlanItem.create({
    data: {
      userId,
      exerciseId: input.exerciseId,
      dayOfWeek: input.dayOfWeek,
      order: (lastItem?.order ?? -1) + 1,
    },
    include: {
      exercise: {
        select: {
          id: true,
          name: true,
          equipment: true,
          loadMode: true,
          videoUrl: true,
        },
      },
    },
  });
}

export async function updateWeeklyPlanItem(
  clerkId: string,
  itemId: string,
  input: UpdateWeeklyPlanInput,
) {
  const userId = await getUserId(clerkId);

  if (input.dayOfWeek !== undefined) {
    validateDay(input.dayOfWeek);
  }

  const item = await prisma.weeklyPlanItem.findFirst({
    where: { id: itemId, userId },
  });

  if (!item) throw new Error("WEEKLY_PLAN_ITEM_NOT_FOUND");

  return prisma.weeklyPlanItem.update({
    where: { id: itemId },
    data: input,
    include: {
      exercise: {
        select: {
          id: true,
          name: true,
          equipment: true,
          loadMode: true,
          videoUrl: true,
        },
      },
    },
  });
}

export async function deleteWeeklyPlanItem(
  clerkId: string,
  itemId: string,
) {
  const userId = await getUserId(clerkId);

  const item = await prisma.weeklyPlanItem.findFirst({
    where: { id: itemId, userId },
    select: { id: true },
  });

  if (!item) throw new Error("WEEKLY_PLAN_ITEM_NOT_FOUND");

  await prisma.weeklyPlanItem.delete({
    where: { id: itemId },
  });

  return { id: itemId };
}



const DEFAULT_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export async function getWeeklyPlanDays(clerkId: string) {
  const userId = await getUserId(clerkId);

  const savedDays = await prisma.weeklyPlanDay.findMany({
    where: { userId },
  });

  return DEFAULT_DAYS.map((defaultName, index) => {
    const dayOfWeek = index + 1;
    const saved = savedDays.find(
      (day) => day.dayOfWeek === dayOfWeek,
    );

    return {
      dayOfWeek,
      name: saved?.name ?? defaultName,
    };
  });
}

export async function updateWeeklyPlanDay(
  clerkId: string,
  dayOfWeek: number,
  name: string,
) {
  const userId = await getUserId(clerkId);

  validateDay(dayOfWeek);

  const cleanName = name.trim();

  if (!cleanName || cleanName.length > 30) {
    throw new Error("INVALID_DAY_NAME");
  }

  return prisma.weeklyPlanDay.upsert({
    where: {
      userId_dayOfWeek: { userId, dayOfWeek },
    },
    create: { userId, dayOfWeek, name: cleanName },
    update: { name: cleanName },
  });
}