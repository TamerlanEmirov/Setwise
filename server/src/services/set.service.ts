
import prisma from "../lib/prisma";
import type { z } from "zod";
import type {
  createSetSchema,
  updateSetSchema,
} from "../validators/set.validator";

type CreateSetInput = z.infer<typeof createSetSchema>;
type UpdateSetInput = z.infer<typeof updateSetSchema>;

// CREATE SET
export async function createSet(
  clerkId: string,
  sessionId: string,
  data: CreateSetInput,
) {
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

  return prisma.exerciseSet.create({
    data: {
      sessionId: session.id,
      setNumber: data.setNumber,
      weightKg: data.weightKg,
      reps: data.reps,
      rir: data.rir,
      isWarmup: data.isWarmup,
    },
  });
}

// GET SETS
export async function getSets(
  clerkId: string,
  sessionId: string,
) {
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
    select: { id: true },
  });

  if (!session) throw new Error("SESSION_NOT_FOUND");

  return prisma.exerciseSet.findMany({
    where: {
      sessionId: session.id,
    },
    orderBy: {
      setNumber: "asc",
    },
  });
}

// UPDATE SET
export async function updateSet(
  clerkId: string,
  setId: string,
  data: UpdateSetInput,
) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) throw new Error("USER_NOT_FOUND");

  const set = await prisma.exerciseSet.findFirst({
    where: {
      id: setId,
      session: {
        userId: user.id,
      },
    },
    select: {
      id: true,
      session: {
        select: {
          status: true,
        },
      },
    },
  });

  if (!set) throw new Error("SET_NOT_FOUND");
  if (set.session.status === "COMPLETED") {
    throw new Error("SESSION_ALREADY_COMPLETED");
  }

  return prisma.exerciseSet.update({
    where: { id: set.id },
    data: {
      setNumber: data.setNumber,
      weightKg: data.weightKg,
      reps: data.reps,
      rir: data.rir,
      isWarmup: data.isWarmup,
    },
  });
}

// DELETE SET
export async function deleteSet(
  clerkId: string,
  setId: string,
) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) throw new Error("USER_NOT_FOUND");

  const set = await prisma.exerciseSet.findFirst({
    where: {
      id: setId,
      session: {
        userId: user.id,
      },
    },
    select: {
      id: true,
      session: {
        select: {
          status: true,
        },
      },
    },
  });

  if (!set) throw new Error("SET_NOT_FOUND");
  if (set.session.status === "COMPLETED") {
    throw new Error("SESSION_ALREADY_COMPLETED");
  }

  await prisma.exerciseSet.delete({
    where: { id: set.id },
  });

  return set;
}
