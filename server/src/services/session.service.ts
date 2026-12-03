import prisma from "../lib/prisma";

import type { z } from "zod";
import type {
  createSessionSchema,
  updateSessionSchema,
} from "../validators/session.validator";
type UpdateSessionInput = z.infer<typeof updateSessionSchema>;
type CreateSessionInput = z.infer<typeof createSessionSchema>;
export async function createSession(
  clerkId: string,
  exerciseId: string,
  data: CreateSessionInput,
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
    },
    select: { id: true },
  });

  if (!exercise) {
    throw new Error("EXERCISE_NOT_FOUND");
  }

  const session = await prisma.exerciseSession.create({
    data: {
      userId: user.id,
      exerciseId: exercise.id,
      performedAt: data.performedAt,
      notes: data.notes,
    },
    include: {
      exercise: true,
      sets: true,
    },
  });

  return session;
}

export async function getSessions(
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
      OR: [
        { createdById: null },
        { createdById: user.id },
      ],
    },
    select: { id: true },
  });

  if (!exercise) {
    throw new Error("EXERCISE_NOT_FOUND");
  }

  const sessions = await prisma.exerciseSession.findMany({
   where: {
  userId: user.id,
  exerciseId: exercise.id,
  status: "COMPLETED",
},
    include: {
      sets: {
        orderBy: {
          setNumber: "asc",
        },
      },
    },
    orderBy: {
      performedAt: "desc",
    },
  });

  return sessions;
};

export async function getSessionById(
  clerkId: string,
  sessionId: string,
) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const session = await prisma.exerciseSession.findFirst({
    where: {
      id: sessionId,
      userId: user.id,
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
      sets: {
        orderBy: {
          setNumber: "asc",
        },
      },
    },
  });

  if (!session) {
    throw new Error("SESSION_NOT_FOUND");
  }

  return session;
};

export async function updateSession(
  clerkId: string,
  sessionId: string,
  data: UpdateSessionInput,
) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const session = await prisma.exerciseSession.findFirst({
    where: {
      id: sessionId,
      userId: user.id,
    },
    select: { id: true },
  });

  if (!session) {
    throw new Error("SESSION_NOT_FOUND");
  }

  const updatedSession = await prisma.exerciseSession.update({
    where: { id: session.id },
    data: {
      performedAt: data.performedAt,
      notes: data.notes,
    },
    include: {
      exercise: true,
      sets: {
        orderBy: {
          setNumber: "asc",
        },
      },
    },
  });

  return updatedSession;
};

export async function deleteSession(
  clerkId: string,
  sessionId: string,
) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const session = await prisma.exerciseSession.findFirst({
    where: {
      id: sessionId,
      userId: user.id,
    },
    select: {
      id: true,
    },
  });

  if (!session) {
    throw new Error("SESSION_NOT_FOUND");
  }

  await prisma.exerciseSession.delete({
    where: {
      id: session.id,
    },
  });

  return session;
}

export async function finishSession(clerkId: string, sessionId: string) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) throw new Error("USER_NOT_FOUND");

  const session = await prisma.exerciseSession.findFirst({
    where: {
      id: sessionId,
      userId: user.id,
    },
    select: {
      id: true,
      status: true,
    },
  });

  if (!session) throw new Error("SESSION_NOT_FOUND");

  if (session.status === "COMPLETED") {
    throw new Error("SESSION_ALREADY_COMPLETED");
  }

  return prisma.exerciseSession.update({
    where: { id: session.id },
    data: {
      status: "COMPLETED",
    },
    include: {
      exercise: true,
      sets: {
        orderBy: { setNumber: "asc" },
      },
    },
  });
};


export async function getDashboardData(clerkId: string) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) throw new Error("USER_NOT_FOUND");

  const now = new Date();

  // UTC gününün başlanğıcı
  const today = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  ));

  // Son 3 gün: bu gün və əvvəlki 2 gün
  const threeDaysAgo = new Date(today);
  threeDaysAgo.setUTCDate(today.getUTCDate() - 2);

  // Həftənin başlanğıcı (Bazar ertəsi)
  const weekStart = new Date(today);
  const day = weekStart.getUTCDay();
  weekStart.setUTCDate(
    weekStart.getUTCDate() - (day === 0 ? 6 : day - 1),
  );

  const sessions = await prisma.exerciseSession.findMany({
    where: {
      userId: user.id,
      status: "COMPLETED",
    },
    include: {
      exercise: {
        select: {
          id: true,
          name: true,
        },
      },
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

  const getVolume = (sets: typeof sessions[number]["sets"]) =>
    sets.reduce(
      (total, set) => total + Number(set.weightKg) * set.reps,
      0,
    );

  // Son 3 günün qrafiki
  const activity = Array.from({ length: 3 }, (_, index) => {
    const date = new Date(threeDaysAgo);
    date.setUTCDate(date.getUTCDate() + index);

    const daySessions = sessions.filter(
      (session) =>
        session.performedAt.toISOString().slice(0, 10) ===
        date.toISOString().slice(0, 10),
    );

    return {
      date: date.toISOString(),
      sessions: daySessions.length,
      sets: daySessions.reduce(
        (total, session) => total + session.sets.length,
        0,
      ),
    };
  });

  const weeklySessions = sessions.filter(
    (session) => session.performedAt >= weekStart,
  );

  const weeklySets = weeklySessions.flatMap(
    (session) => session.sets,
  );

  const activeDays = new Set(
    weeklySessions.map((session) =>
      session.performedAt.toISOString().slice(0, 10),
    ),
  ).size;

  const totalSets = sessions.reduce(
    (total, session) => total + session.sets.length,
    0,
  );

  const weeklyVolume = getVolume(weeklySets);

  // Son 5 məşq
  const recentWorkouts = sessions
    .slice(-5)
    .reverse()
    .map((session) => ({
      id: session.id,
      exerciseId: session.exercise.id,
      exerciseName: session.exercise.name,
      performedAt: session.performedAt,
      setCount: session.sets.length,
      volume: Number(getVolume(session.sets).toFixed(2)),
    }));

  // Yeni PR: əvvəlki e1RM nəticələrini üstələyən məşq
  const bestByExercise = new Map<string, number>();
  const recentPRs: {
    exerciseName: string;
    value: number;
    date: Date;
  }[] = [];

  const prPeriod = new Date(today);
  prPeriod.setUTCDate(prPeriod.getUTCDate() - 7);

  for (const session of sessions) {
    if (session.sets.length === 0) continue;

    const sessionBest = Math.max(
      ...session.sets.map(
        (set) => Number(set.weightKg) * (1 + set.reps / 30),
      ),
    );

    const previousBest = bestByExercise.get(session.exerciseId) ?? 0;

    if (
      sessionBest > previousBest &&
      session.performedAt >= prPeriod
    ) {
      recentPRs.push({
        exerciseName: session.exercise.name,
        value: Number(sessionBest.toFixed(2)),
        date: session.performedAt,
      });
    }

    if (sessionBest > previousBest) {
      bestByExercise.set(session.exerciseId, sessionBest);
    }
  }

  // Dashboard mesajları
  const messages: {
    type: "PR" | "ACHIEVEMENT" | "REMINDER" | "MOTIVATION";
    title: string;
    description: string;
  }[] = [];

  if (recentPRs.length > 0) {
    const latestPR = recentPRs[recentPRs.length - 1];

    messages.push({
      type: "PR",
      title: "New personal record!",
      description: `You reached a new record in ${latestPR.exerciseName}. Keep pushing!`,
    });
  }

  if (sessions.length === 1) {
    messages.push({
      type: "ACHIEVEMENT",
      title: "Your fitness journey has started!",
      description: "Your first workout is complete. Keep going!",
    });
  } else if (sessions.length >= 10) {
    messages.push({
      type: "ACHIEVEMENT",
      title: "10+ workouts completed!",
      description: "Consistency is what builds progress. Great work!",
    });
  }

  const lastSession = sessions[sessions.length - 1];

  if (
    lastSession &&
    now.getTime() - lastSession.performedAt.getTime() >=
      5 * 24 * 60 * 60 * 1000
  ) {
    messages.push({
      type: "REMINDER",
      title: "Ready to get back on track?",
      description: "It has been a while since your last workout.",
    });
  }

  if (weeklySessions.length >= 3) {
    messages.push({
      type: "ACHIEVEMENT",
      title: "Weekly goal achieved!",
      description: "You completed 3 workouts this week. Excellent work!",
    });
  }

  if (messages.length === 0) {
    messages.push({
      type: "MOTIVATION",
      title: "Every workout counts!",
      description: "Stay consistent and keep building your progress.",
    });
  }

  return {
    activity,
    overview: {
      weeklyWorkouts: weeklySessions.length,
      totalSets,
      weeklyVolume: Number(weeklyVolume.toFixed(2)),
      activeDays,
    },
    messages,
    recentWorkouts,
  };
}



export async function getTodayTrainingData(
  clerkId: string,
  timeZone: string = "UTC",
) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) throw new Error("USER_NOT_FOUND");

  const now = new Date();

  const weekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  let dayName: string;
  let date: string;

  try {
    dayName = new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "long",
    }).format(now);

    date = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
  } catch {
    throw new Error("INVALID_TIMEZONE");
  }

  const jsDay = weekdays.indexOf(dayName);
  const dayOfWeek = jsDay === 0 ? 7 : jsDay;

  const savedDay = await prisma.weeklyPlanDay.findUnique({
    where: {
      userId_dayOfWeek: {
        userId: user.id,
        dayOfWeek,
      },
    },
    select: { name: true },
  });

  const planItems = await prisma.weeklyPlanItem.findMany({
    where: {
      userId: user.id,
      dayOfWeek,
    },
    orderBy: { order: "asc" },
    include: {
      exercise: {
        select: {
          id: true,
          name: true,
          equipment: true,
          loadMode: true,
          sessions: {
            where: {
              userId: user.id,
              status: "COMPLETED",
            },
            orderBy: { performedAt: "desc" },
            take: 2,
            select: {
              id: true,
              performedAt: true,
              sets: {
                orderBy: { setNumber: "asc" },
                select: {
                  id: true,
                  setNumber: true,
                  weightKg: true,
                  reps: true,
                  rir: true,
                  isWarmup: true,
                },
              },
            },
          },
        },
      },
    },
  });

  return {
    today: {
      dayOfWeek,
      dayName: savedDay?.name ?? dayName,
      date,
      exercises: planItems.map((item) => ({
        id: item.exercise.id,
        name: item.exercise.name,
        equipment: item.exercise.equipment,
        loadMode: item.exercise.loadMode,
        sessions: item.exercise.sessions.map((session) => ({
          id: session.id,
          performedAt: session.performedAt,
          sets: session.sets.map((set) => ({
            ...set,
            weightKg: Number(set.weightKg),
          })),
        })),
      })),
    },
  };
}
