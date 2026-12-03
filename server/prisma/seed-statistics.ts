
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

const TEST_MARKER = "[STATISTICS_TEST_SEED]";

const testSessions = [
  {
    date: "2026-06-06",
    sets: [
      { weight: 50, reps: 10 },
      { weight: 50, reps: 9 },
      { weight: 45, reps: 10 },
    ],
  },
  {
    date: "2026-07-04",
    sets: [
      { weight: 55, reps: 10 },
      { weight: 55, reps: 8 },
      { weight: 50, reps: 10 },
    ],
  },
  {
    date: "2026-08-01",
    sets: [
      { weight: 60, reps: 8 },
      { weight: 55, reps: 10 },
      { weight: 50, reps: 10 },
    ],
  },
  {
    date: "2026-08-29",
    sets: [
      { weight: 60, reps: 10 },
      { weight: 60, reps: 8 },
      { weight: 55, reps: 10 },
    ],
  },
  {
    date: "2026-09-26",
    sets: [
      { weight: 65, reps: 8 },
      { weight: 60, reps: 9 },
      { weight: 55, reps: 10 },
    ],
  },
  {
    date: "2026-10-24",
    sets: [
      { weight: 67.5, reps: 8 },
      { weight: 65, reps: 8 },
      { weight: 60, reps: 10 },
    ],
  },
  {
    date: "2026-11-21",
    sets: [
      { weight: 70, reps: 6 },
      { weight: 65, reps: 8 },
      { weight: 60, reps: 10 },
    ],
  },
];

async function main() {
  console.log("Creating statistics test data...");

  const email = process.env.SEED_USER_EMAIL;

  if (!email) {
    throw new Error("SEED_USER_EMAIL is missing from .env");
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true },
  });

  if (!user) {
    throw new Error(`User not found: ${email}`);
  }

  const exercise = await prisma.exercise.findFirst({
    where: {
      name: "Bench Press",
      createdById: null,
      isArchived: false,
    },
    select: { id: true, name: true },
  });

  if (!exercise) {
    throw new Error("Standard Bench Press exercise not found.");
  }

  // Ensure Bench Press belongs to the user's collection.
  await prisma.userExercise.upsert({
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
  });

  // Remove only sessions previously created by this test script.
  await prisma.exerciseSession.deleteMany({
    where: {
      userId: user.id,
      exerciseId: exercise.id,
      notes: {
        startsWith: TEST_MARKER,
      },
    },
  });

  // Create completed sessions with their sets.
  for (const sessionData of testSessions) {
    await prisma.exerciseSession.create({
      data: {
        userId: user.id,
        exerciseId: exercise.id,
        performedAt: new Date(`${sessionData.date}T12:00:00.000Z`),
        status: "COMPLETED",
        notes: `${TEST_MARKER} Test workout`,
        sets: {
          create: sessionData.sets.map((set, index) => ({
            setNumber: index + 1,
            weightKg: set.weight,
            reps: set.reps,
            rir: 2,
            isWarmup: false,
          })),
        },
      },
    });

    console.log(`Created session: ${sessionData.date}`);
  }

  console.log("--------------------------------");
  console.log("Statistics test data created!");
  console.log(`User: ${user.email}`);
  console.log(`Exercise: ${exercise.name}`);
  console.log(`Sessions: ${testSessions.length}`);
  console.log(`Working sets: ${testSessions.length * 3}`);
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
