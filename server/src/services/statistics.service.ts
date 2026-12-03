
import prisma from "../lib/prisma";

type StatisticsMetric = "e1rm" | "volume" | "weight" | "reps";
type StatisticsRange = "1m" | "3m" | "6m" | "1y" | "all";

interface StatisticsFilters {
  metric: StatisticsMetric;
  range: StatisticsRange;
  setNumber: number | null;
}

function getStartDate(range: StatisticsRange): Date | null {
  if (range === "all") return null;

  const date = new Date();

  switch (range) {
    case "1m":
      date.setMonth(date.getMonth() - 1);
      break;
    case "3m":
      date.setMonth(date.getMonth() - 3);
      break;
    case "6m":
      date.setMonth(date.getMonth() - 6);
      break;
    case "1y":
      date.setFullYear(date.getFullYear() - 1);
      break;
  }

  return date;
}

function calculateE1RM(weight: number, reps: number): number {
  return weight * (1 + reps / 30);
}

export async function getExerciseStatistics(
  clerkId: string,
  exerciseId: string,
  filters: StatisticsFilters,
) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) throw new Error("USER_NOT_FOUND");

  const exercise = await prisma.exercise.findFirst({
    where: {
      id: exerciseId,
      isArchived: false,
      OR: [
        { createdById: null },
        { createdById: user.id },
      ],
      userExercises: {
        some: { userId: user.id },
      },
    },
    select: {
      id: true,
      name: true,
    },
  });

  if (!exercise) throw new Error("EXERCISE_NOT_FOUND");

  const startDate = getStartDate(filters.range);

  const sessions = await prisma.exerciseSession.findMany({
    where: {
      userId: user.id,
      exerciseId: exercise.id,
      status: "COMPLETED",
      ...(startDate && {
        performedAt: { gte: startDate },
      }),
    },
    include: {
      sets: {
        where: {
          isWarmup: false,
        },
        orderBy: {
          setNumber: "asc",
        },
      },
    },
    orderBy: {
      performedAt: "asc",
    },
  });

  const chartData = sessions
    .map((session) => {
      const allSets = session.sets;

      const filteredSets =
        filters.setNumber === null || filters.metric === "volume"
          ? allSets
          : allSets.filter(
              (set) => set.setNumber === filters.setNumber,
            );

      if (filteredSets.length === 0) return null;

      let value = 0;

      switch (filters.metric) {
        case "e1rm":
          value = Math.max(
            ...filteredSets.map((set) =>
              calculateE1RM(Number(set.weightKg), set.reps),
            ),
          );
          break;

        case "volume":
          value = allSets.reduce(
            (total, set) =>
              total + Number(set.weightKg) * set.reps,
            0,
          );
          break;

        case "weight":
          value = Math.max(
            ...filteredSets.map((set) => Number(set.weightKg)),
          );
          break;

        case "reps":
          value = Math.max(
            ...filteredSets.map((set) => set.reps),
          );
          break;
      }

      return {
        sessionId: session.id,
        date: session.performedAt,
        value: Number(value.toFixed(2)),
        setCount: filteredSets.length,
      };
    })
    .filter((point) => point !== null);

  const allSets = sessions.flatMap((session) => session.sets);

  const totalVolume = allSets.reduce(
    (total, set) =>
      total + Number(set.weightKg) * set.reps,
    0,
  );

  const bestValue =
    chartData.length > 0
      ? Math.max(...chartData.map((point) => point.value))
      : 0;

  return {
    exercise,
    filters,
    summary: {
      totalSessions: sessions.length,
      totalWorkingSets: allSets.length,
      totalVolume: Number(totalVolume.toFixed(2)),
      bestValue: Number(bestValue.toFixed(2)),
    },
    chartData,
  };
}
