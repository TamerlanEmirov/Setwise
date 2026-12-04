
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";

import { apiRequest } from "@/src/lib/api";
import type { Exercise } from "@/src/types/exercise";
import ExerciseDetailClient from "./ExerciseDetailClient";

type Session = {
  id: string;
  performedAt: string;
  notes: string | null;
  sets: {
    id: string;
    setNumber: number;
    weightKg: number | string;
    reps: number;
    rir: number | null;
    isWarmup: boolean;
  }[];
};

type ExerciseResponse = {
  status: "success";
  data: Exercise;
};

type SessionsResponse = {
  status: "success";
  data: Session[];
};

type PageProps = {
  params: Promise<{ exerciseId: string }>;
};

export default function ExerciseDetailPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ExerciseDetailLoading />}>
      <ExerciseDetailContent params={params} />
    </Suspense>
  );
}


async function ExerciseDetailContent({ params }: PageProps) {
  const { exerciseId } = await params;
  const { userId, getToken } = await auth();

  if (!userId) redirect("/");

  const token = await getToken();

  if (!token) redirect("/");

  let exercise: Exercise;
  let sessions: Session[];

  try {
    const [exerciseResponse, sessionsResponse] = await Promise.all([
      apiRequest<ExerciseResponse>(
        `/api/exercises/${exerciseId}`,
        token,
      ),
      apiRequest<SessionsResponse>(
        `/api/exercises/${exerciseId}/sessions`,
        token,
      ),
    ]);

    exercise = exerciseResponse.data;
    sessions = sessionsResponse.data;
  } catch (error) {
    console.error("Failed to load exercise detail:", error);

    if (
      error instanceof Error &&
      error.message.toLowerCase().includes("exercise not found")
    ) {
      notFound();
    }

    throw error;
  }

  return (
    <ExerciseDetailClient
      exercise={exercise}
      initialSessions={sessions}
    />
  );
}


function ExerciseDetailLoading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-8">
      <div className="h-5 w-36 rounded bg-muted" />

      <div className="rounded-xl border border-border p-8">
        <div className="h-8 w-64 rounded bg-muted" />
        <div className="mt-4 h-4 w-full max-w-md rounded bg-muted" />
        <div className="mt-8 h-10 w-36 rounded-lg bg-muted" />
      </div>

      <div className="h-6 w-40 rounded bg-muted" />

      <div className="h-24 rounded-xl bg-muted" />
    </div>
  );
}
