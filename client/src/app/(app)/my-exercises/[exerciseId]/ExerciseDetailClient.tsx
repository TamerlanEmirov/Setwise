
"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Dumbbell,
  LoaderCircle,
  Play,
  Clock3,
} from "lucide-react";

import { apiRequest } from "@/src/lib/api";
import type { Exercise } from "@/src/types/exercise";
import ExerciseStatistics from "./components/ExerciseStatistics";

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

type CreateSessionResponse = {
  status: "success";
  data: Session;
};

type ExerciseDetailClientProps = {
  exercise: Exercise;
  initialSessions: Session[];
};

export default function ExerciseDetailClient({
  exercise,
  initialSessions,
}: ExerciseDetailClientProps) {
  const { getToken } = useAuth();
  const router = useRouter();

  const [isStarting, setIsStarting] = useState(false);

  async function handleStartSession() {
    try {
      setIsStarting(true);

      const token = await getToken();

      if (!token) {
        throw new Error("Authentication required");
      }

      const response = await apiRequest<CreateSessionResponse>(
        `/api/exercises/${exercise.id}/sessions`,
        token,
        {
          method: "POST",
          body: JSON.stringify({}),
        },
      );

      router.push(
        `/my-exercises/${exercise.id}/sessions/${response.data.id}`,
      );
    } catch (error) {
      console.error("Failed to start session:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Failed to start session",
      );
    } finally {
      setIsStarting(false);
    }
  }

  return (
    <section className="mx-auto max-w-5xl space-y-8">
      <Link
        href="/my-exercises"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to My Exercises
      </Link>

      <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Dumbbell className="size-6" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {exercise.name}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {exercise.description || "No description available."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartSession}
            disabled={isStarting}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isStarting ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Play className="size-4" />
            )}
            {isStarting ? "Starting..." : "Start Session"}
          </button>
        </div>

        <div className="mt-7 border-t border-border pt-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Equipment
              </p>
              <p className="mt-2 text-sm font-medium">
                {exercise.equipment.replaceAll("_", " ")}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Load mode
              </p>
              <p className="mt-2 text-sm font-medium">
                {exercise.loadMode.replaceAll("_", " ")}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Target muscles
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {exercise.muscles.map((muscle) => (
                <span
                  key={muscle.muscleGroup.id}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                    muscle.role === "PRIMARY"
                      ? "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {muscle.muscleGroup.name}
                  <span className="ml-1 opacity-70">
                    {muscle.role === "PRIMARY"
                      ? "· Primary"
                      : "· Secondary"}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
              <ExerciseStatistics exerciseId={exercise.id} />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Workout History
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your previous sessions for this exercise.
          </p>
        </div>

        {initialSessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-5 py-12 text-center">
            <Clock3 className="mx-auto size-7 text-muted-foreground" />

            <h3 className="mt-3 font-semibold">
              No workout history yet
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Start your first session to track your progress.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {initialSessions.map((session) => (
              <div
                key={session.id}
                className="rounded-xl border border-border bg-card p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">
                      {new Date(session.performedAt).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        },
                      )}
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {session.sets.length}{" "}
                      {session.sets.length === 1 ? "set" : "sets"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {session.sets.map((set) => (
                      <span
                        key={set.id}
                        className="rounded-md bg-muted px-2.5 py-1.5 text-xs text-muted-foreground"
                      >
                        {Number(set.weightKg)} kg × {set.reps}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
