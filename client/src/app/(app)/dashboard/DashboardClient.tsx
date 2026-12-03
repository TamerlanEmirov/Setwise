
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import {
  CalendarDays,
  Dumbbell,
  ExternalLink,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { apiRequest } from "@/src/lib/api";
import Notifications from "./Notifications";

type TrainingSet = {
  id: string;
  setNumber: number;
  weightKg: number;
  reps: number;
  rir: number | null;
  isWarmup: boolean;
};

type TrainingSession = {
  id: string;
  performedAt: string;
  sets: TrainingSet[];
};

type TrainingExercise = {
  id: string;
  name: string;
  equipment: string;
  loadMode: string;
  sessions: TrainingSession[];
};

type TodayTrainingResponse = {
  status: string;
  data: {
    today: {
      dayOfWeek: number;
      dayName: string;
      date: string;
      exercises: TrainingExercise[];
    };
  };
};

function formatRelativeDate(date: string) {
  const diff = Math.floor(
    (new Date().getTime() - new Date(date).getTime()) /
      (1000 * 60 * 60 * 24),
  );

  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";

  return `${diff} days ago`;
}

function SessionCard({
  session,
  index,
}: {
  session: TrainingSession;
  index: number;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm font-medium">
          {index === 0 ? "Last session" : "Previous session"}
        </p>

        <span className="text-xs text-muted-foreground">
          {formatRelativeDate(session.performedAt)}
        </span>
      </div>

      {session.sets.length > 0 ? (
        <div className="space-y-2">
          {session.sets.map((set) => (
            <div
              key={set.id}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="text-muted-foreground">
                Set {set.setNumber}
                {set.isWarmup && " · Warmup"}
              </span>

              <span className="font-semibold tabular-nums">
                {set.weightKg} kg × {set.reps}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No sets recorded.
        </p>
      )}
    </div>
  );
}

export default function DashboardClient() {
  const { getToken } = useAuth();

  const [data, setData] = useState<TodayTrainingResponse["data"]["today"] | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTodayTraining() {
      try {
        setLoading(true);
        setError("");

        console.log("Dashboard: fetching today's training");

        const token = await getToken();

        if (!token) {
          throw new Error("Authentication required.");
        }

        const timeZone =
          Intl.DateTimeFormat().resolvedOptions().timeZone;

        const result = await apiRequest<TodayTrainingResponse>(
          `/api/dashboard/today?timeZone=${encodeURIComponent(timeZone)}`,
          token,
        );

        console.log("Dashboard API response:", result);

        setData(result.data.today);
      } catch (err) {
        console.error("Dashboard loading error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load today's training.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadTodayTraining();
  }, [getToken]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto flex max-w-7xl items-center gap-3 rounded-xl border border-destructive/30 p-5 text-sm text-destructive">
        <AlertCircle className="size-5 shrink-0" />
        {error}
      </div>
    );
  }

  const exercises = data?.exercises ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 md:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="size-4" />
            {data?.dayName}

            {data?.date && (
              <>
                <span>·</span>
                {data.date}
              </>
            )}
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            {data?.dayName || "Today's Training"}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Your planned exercises for today.
          </p>
        </div>

        <Link
          href="/weekly-plan"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          Weekly Plan
          <ExternalLink className="size-4" />
        </Link>
      </div>

      {/* Empty state */}
      {exercises.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-16 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-muted">
            <Dumbbell className="size-6 text-muted-foreground" />
          </div>

          <h2 className="text-lg font-semibold">
            No exercises planned
          </h2>

          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            You don't have any exercises assigned to today.
            Add exercises to your weekly plan to see them here.
          </p>

          <Link
            href="/weekly-plan"
            className="mt-5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Manage Weekly Plan
          </Link>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="flex items-center justify-between rounded-xl border border-border bg-card px-5 py-4">
            <div>
              <p className="font-semibold">{data?.dayName}</p>

              <p className="mt-1 text-sm text-muted-foreground">
                Today's planned training
              </p>
            </div>

            <div className="text-right">
              <p className="text-2xl font-bold tabular-nums">
                {exercises.length}
              </p>

              <p className="text-xs text-muted-foreground">
                {exercises.length === 1 ? "Exercise" : "Exercises"}
              </p>
            </div>
          </div>

          {/* Exercises */}
          <div className="space-y-5">
            {exercises.map((exercise, index) => (
              <section
                key={exercise.id}
                className="rounded-2xl border border-border bg-card p-5 sm:p-6"
              >
                <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="mb-1 flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="text-xs text-muted-foreground">
                        {exercise.equipment
                          .replaceAll("_", " ")
                          .toLowerCase()}
                      </span>
                    </div>

                    <h2 className="text-xl font-semibold tracking-tight">
                      {exercise.name}
                    </h2>
                  </div>

                  <Link
                    href={`/my-exercises/${exercise.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                  >
                    View exercise
                    <ExternalLink className="size-3.5" />
                  </Link>
                </div>

                {exercise.sessions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-muted/30 p-5">
                    <p className="text-sm font-medium">
                      No previous sessions yet
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Your previous performance will appear here
                      after you complete your first session.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {exercise.sessions.map((session, sessionIndex) => (
                      <SessionCard
                        key={session.id}
                        session={session}
                        index={sessionIndex}
                      />
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        </>
      )}
            <Notifications />
      
    </div>
  );
}
