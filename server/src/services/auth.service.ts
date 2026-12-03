
import { clerkClient } from "@clerk/express";
import prisma from "../lib/prisma";

export async function syncUser(clerkId: string) {
  const clerkUser = await clerkClient.users.getUser(clerkId);

  const email =
    clerkUser.primaryEmailAddress?.emailAddress ?? null;

  const name =
    [clerkUser.firstName, clerkUser.lastName]
      .filter(Boolean)
      .join(" ") || null;

  const imageUrl = clerkUser.imageUrl || null;

  const user = await prisma.user.upsert({
    where: {
      clerkId,
    },
    update: {
      email,
      name,
      imageUrl,
    },
    create: {
      clerkId,
      email,
      name,
      imageUrl,
    },
    select: {
      id: true,
      clerkId: true,
      email: true,
      name: true,
      imageUrl: true,
      weightUnit: true,
    },
  });

  return user;
}
