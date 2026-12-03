import prisma from "../lib/prisma";

type NotificationType = "success" | "info" | "warning";

type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: Date;
};

function getDayOfWeek(timeZone: string) {
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone,
  }).format(new Date());

  const days: Record<string, number> = {
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
    Sun: 7,
  };

  return days[weekday];
}

export async function getNotifications(
  clerkId: string,
  timeZone = "UTC",
) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const notifications: AppNotification[] = [];
  const now = new Date();
  const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  // 1. Today's workout reminder
  const dayOfWeek = getDayOfWeek(timeZone);

  const [planDay, plannedExercises] = await Promise.all([
    prisma.weeklyPlanDay.findUnique({
      where: {
        userId_dayOfWeek: {
          userId: user.id,
          dayOfWeek,
        },
      },
      select: { name: true },
    }),

    prisma.weeklyPlanItem.findMany({
      where: {
        userId: user.id,
        dayOfWeek,
      },
      select: {
        exercise: {
          select: { name: true },
        },
      },
    }),
  ]);

  if (plannedExercises.length > 0) {
    const dayName =
      planDay?.name ??
      new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        timeZone,
      }).format(now);

    notifications.push({
      id: "workout-reminder",
      type: "info",
      title: "Today's Training",
      message: `Today is ${dayName}. You have ${plannedExercises.length} planned exercise${plannedExercises.length > 1 ? "s" : ""}. Ready to train?`,
      createdAt: now,
    });
  }

  // 2. Get completed sessions and their working sets
  const sessions = await prisma.exerciseSession.findMany({
    where: {
      userId: user.id,
      status: "COMPLETED",
    },
    orderBy: {
      performedAt: "desc",
    },
    select: {
      id: true,
      performedAt: true,
      exerciseId: true,
      exercise: {
        select: { name: true },
      },
      sets: {
        where: { isWarmup: false },
        select: {
          weightKg: true,
        },
      },
    },
  });

  const getMaxWeight = (sets: { weightKg: unknown }[]) => {
    if (sets.length === 0) return null;

    return Math.max(...sets.map((set) => Number(set.weightKg)));
  };

  // 3. Recent completed session message
  const latestSession = sessions[0];

  if (
    latestSession &&
    latestSession.performedAt >= last24Hours
  ) {
    notifications.push({
      id: `session-${latestSession.id}`,
      type: "success",
      title: "Session Completed",
      message: `You completed ${latestSession.exercise.name}. Great work — consistency is what builds progress!`,
      createdAt: latestSession.performedAt,
    });
  }

  // 4. Compare performance separately for each exercise
  const sessionsByExercise = new Map<string, typeof sessions>();

  for (const session of sessions) {
    const current = sessionsByExercise.get(session.exerciseId) ?? [];
    current.push(session);
    sessionsByExercise.set(session.exerciseId, current);
  }

  for (const exerciseSessions of sessionsByExercise.values()) {
    const validSessions = exerciseSessions
      .map((session) => ({
        ...session,
        maxWeight: getMaxWeight(session.sets),
      }))
      .filter(
        (session): session is (typeof session & { maxWeight: number }) =>
          session.maxWeight !== null,
      );

    const latest = validSessions[0];
    const previous = validSessions[1];
    const third = validSessions[2];

    if (!latest || !previous) continue;

    const exerciseName = latest.exercise.name;

    // 5. New personal record (only if achieved in the last 24 hours)
    const previousBest = Math.max(
      ...validSessions.slice(1).map((session) => session.maxWeight),
    );

    if (
      latest.performedAt >= last24Hours &&
      latest.maxWeight > previousBest
    ) {
      notifications.push({
        id: `pr-${latest.id}`,
        type: "success",
        title: "New Personal Record!",
        message: `You reached ${latest.maxWeight} kg on ${exerciseName}. That's a new personal best! Keep progressing.`,
        createdAt: latest.performedAt,
      });
    }

    // 6. Performance drop
    if (latest.maxWeight < previous.maxWeight) {
      notifications.push({
        id: `drop-${latest.id}`,
        type: "warning",
        title: "Performance Drop",
        message: `Your latest ${exerciseName} result is lower than the previous one. One weaker session is normal — focus on recovery and consistency.`,
        createdAt: latest.performedAt,
      });
    }

    // 7. Three consecutive drops
    if (
      third &&
      latest.maxWeight < previous.maxWeight &&
      previous.maxWeight < third.maxWeight
    ) {
      notifications.push({
        id: `consecutive-drop-${latest.id}`,
        type: "warning",
        title: "Time to Check Your Recovery",
        message: `Your ${exerciseName} performance has decreased across three sessions. Review your sleep, nutrition and recovery before pushing harder.`,
        createdAt: latest.performedAt,
      });
    }
  }

  return notifications.sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );
}